// API integration checks use an isolated schema, without real accounts or results.
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const pg = require('pg');
const jwt = require('jsonwebtoken');
require('dotenv').config({path: path.resolve(__dirname, '../../.env.local'), quiet: true});
const schema = 'qa_classrooms_' + crypto.randomBytes(8).toString('hex');
const originalConnect = pg.Pool.prototype.connect;
const pools = new Set();
pg.Pool.prototype.connect = async function(...args) {
  pools.add(this);
  const callback=args[0];
  if(typeof callback==='function')return originalConnect.call(this,(error,client,release)=>{
    if(error)return callback(error);
    client.query(`SET search_path TO ${schema}, public`).then(()=>callback(null,client,release)).catch(e=>{release();callback(e);});
  });
  const client = await originalConnect.call(this);
  await client.query(`SET search_path TO ${schema}, public`);
  return client;
};
process.env.JWT_SECRET = crypto.randomBytes(48).toString('hex');
const pool = new pg.Pool({connectionString: process.env.DATABASE_URL, ssl: {rejectUnauthorized: true}});
const users = {a: {id: 1, role: 'teacher'}, b: {id: 2, role: 'teacher'}, s: {id: 3, role: 'student'}, other: {id: 4, role: 'student'}, admin: {id: 5, role: 'admin'}};
let checks = 0;

async function call(handler, actor, query = {}, body, method = body ? 'POST' : 'GET') {
  const token = actor ? jwt.sign(actor, process.env.JWT_SECRET, {expiresIn: '10m'}) : null;
  const req = {method, query, body, headers: token ? {authorization: `Bearer ${token}`} : {}, socket: {remoteAddress: '127.0.0.1'}};
  const res = {statusCode: 200, headersSent: false, setHeader() {}, status(n) {this.statusCode = n; return this;}, json(data) {this.data = data; this.headersSent = true; return this;}, end() {this.headersSent = true; return this;}};
  await handler(req, res);
  return {status: res.statusCode, data: res.data};
}
function expect(response, status, label) {assert.equal(response.status, status, `${label}: ${JSON.stringify(response.data)}`); checks++; return response.data;}

async function main() {
  await pool.query(`CREATE SCHEMA ${schema}`);
  console.log('Created isolated schema.');
  try {
    for (const table of ['users','tests','questions','options','results','exam_attempts','test_history','security_rate_limits','test_question_assignments']) {
      console.log('Preparing',table);
      await pool.query(`CREATE TABLE ${schema}.${table} (LIKE public.${table} INCLUDING DEFAULTS INCLUDING CONSTRAINTS INCLUDING INDEXES)`);
      const serial = await pool.query("SELECT column_name FROM information_schema.columns WHERE table_schema=$1 AND table_name=$2 AND column_default LIKE 'nextval%'", [schema, table]);
      for (const {column_name} of serial.rows) {
        const seq = `${table}_${column_name}_qa_seq`;
        await pool.query(`CREATE SEQUENCE ${schema}.${seq}; ALTER TABLE ${schema}.${table} ALTER COLUMN ${column_name} SET DEFAULT nextval('${schema}.${seq}')`);
      }
    }
    await pool.query(fs.readFileSync(path.resolve(__dirname, '../migrations/20261201-classrooms.sql'), 'utf8'));
    console.log('Applied classroom migration.');
    assert.equal((await pool.query('SELECT current_schema() AS name')).rows[0].name, schema);
    for (const [name, u] of Object.entries(users)) await pool.query('INSERT INTO users(id,name,email,password_hash,role) VALUES($1,$2,$3,$4,$5)', [u.id, name, `${name}@classroom-check.invalid`, 'unused', u.role]);
    const owned = crypto.randomUUID(), foreign = crypto.randomUUID(), shared = crypto.randomUUID();
    for (const [id, owner] of [[owned,1],[foreign,2],[shared,5]]) {
      await pool.query("INSERT INTO tests(id,title,subject,created_by,is_published,exam_mode,answers_released,language,language_group,questions_per_attempt) VALUES($1,'Classroom check','QA',$2,true,false,false,'kk',$1,1)", [id,owner]);
      const q = (await pool.query("INSERT INTO questions(test_id,text,type) VALUES($1,'Question','MULTIPLE_CHOICE') RETURNING id", [id])).rows[0];
      await pool.query("INSERT INTO options(question_id,text,is_correct) VALUES($1,'A',true),($1,'B',false)", [q.id]);
    }
    require('tsx/cjs');
    console.log('Loading API handlers.');
    const groups = require('../../api/groups/index.ts').default;
    const tests = require('../../api/tests/index.ts').default;
    const test = require('../../api/tests/[id].ts').default;
    const results = require('../../api/results/index.ts').default;
    console.log('Checking API permissions.');
    const a = expect(await call(groups,users.a,{}, {action:'create',name:'Class A'}),201,'create A');
    const b = expect(await call(groups,users.b,{}, {action:'create',name:'Class B'}),201,'create B');
    expect(await call(groups,null),401,'anonymous groups');
    expect(await call(groups,users.s,{}, {action:'create',name:'No'}),405,'learner cannot create');
    expect(await call(groups,users.b,{id:a.id}),404,'foreign roster denied');
    expect(await call(groups,users.b,{id:a.id},{action:'rotate-code'}),404,'foreign code rotation denied');
    expect(await call(groups,users.s,{}, {action:'join',code:a.invite_code}),200,'join A');
    expect(await call(groups,users.s,{}, {action:'join',code:a.invite_code}),200,'join idempotent');
    expect(await call(groups,users.other,{}, {action:'join',code:b.invite_code}),200,'join B');
    expect(await call(groups,users.s,{id:b.id}),404,'foreign learner group denied');
    const safeGroup=expect(await call(groups,users.s,{id:a.id}),200,'own learner group');
    assert.equal(safeGroup.invite_code,undefined);assert.deepEqual(safeGroup.members,[]);checks+=2;
    expect(await call(groups,users.a,{id:a.id},{action:'assign',test_id:owned}),200,'assign own');
    expect(await call(groups,users.a,{id:a.id},{action:'assign',test_id:foreign}),403,'cannot assign foreign');
    expect(await call(groups,users.a,{id:a.id},{action:'assign',test_id:shared}),200,'assign shared library');
    expect(await call(groups,users.b,{id:b.id},{action:'assign',test_id:foreign}),200,'B assigns own');
    const studentTests=expect(await call(tests,users.s),200,'assigned catalogue');
    assert.deepEqual(new Set(studentTests.map(t=>t.id)),new Set([owned,shared]));checks++;
    expect(await call(test,users.other,{id:owned}),403,'foreign direct URL denied');
    expect(await call(test,users.other,{id:owned},{action:'begin'}),403,'foreign attempt denied');
    expect(await call(test,users.other,{id:owned},{action:'question-audio'}),403,'foreign audio denied');
    expect(await call(test,users.s,{id:owned,forAttempt:'true'}),200,'assigned practice opens');
    expect(await call(test,users.other,{id:owned,summary:'true'}),403,'foreign summary denied');
    expect(await call(results,users.other,{}, {test_id:owned,submission_id:'denied'}),403,'foreign submission denied');
    expect(await call(test,users.b,{id:owned},{action:'begin'}),403,'foreign teacher POST denied');
    const ownList=expect(await call(tests,users.a,{all:'true'}),200,'teacher catalogue');
    assert(!ownList.some(t=>t.id===foreign));checks++;
    for(const student of [3,4]) await pool.query("INSERT INTO results(user_id,test_id,score,total,review) VALUES($1,$2,1,1,'[]')",[student,shared]);
    const visibleResults=expect(await call(results,users.a),200,'teacher own learners results');
    assert.equal(visibleResults.length,1);assert.equal(visibleResults[0].user_id,3);checks+=2;
    const hiddenId=(await pool.query('SELECT id FROM results WHERE user_id=4')).rows[0].id;
    expect(await call(results,users.a,{id:hiddenId}),404,'foreign shared result details denied');
    const retake=expect(await call(test,users.a,{id:owned},{action:'retake'},'PATCH'),201,'create retake');
    assert((await pool.query('SELECT 1 FROM classroom_tests WHERE classroom_id=$1 AND test_id=$2',[a.id,retake.id])).rowCount);checks++;
    expect(await call(test,users.s,{id:retake.id}),403,'draft retake stays closed');
    expect(await call(groups,users.a,{id:a.id},{action:'rotate-code'}),200,'rotate code');
    expect(await call(groups,users.other,{}, {action:'join',code:a.invite_code}),404,'old invitation revoked');
    expect(await call(groups,users.a,{id:a.id},{action:'unassign',test_id:owned}),200,'unassign');
    expect(await call(test,users.s,{id:owned}),403,'unassigned direct URL denied');
    const before=Number((await pool.query('SELECT count(*) FROM results')).rows[0].count);
    expect(await call(groups,users.a,{id:a.id},{action:'remove-member',student_id:3}),200,'remove membership');
    expect(await call(test,users.s,{id:shared}),403,'removed learner denied');
    assert.equal(Number((await pool.query('SELECT count(*) FROM results')).rows[0].count),before);checks++;
    expect(await call(groups,users.b,{id:b.id},{action:'archive'}),200,'archive own class');
    expect(await call(test,users.other,{id:foreign}),403,'archived class access revoked');
    const adminList=expect(await call(groups,users.admin),200,'administrator overview');
    assert(adminList.some(g=>g.id===a.id)&&!adminList.some(g=>g.id===b.id));checks++;
    console.log(`PASS: ${checks} classroom checks. Two teachers and two learners are isolated; results retained.`);
  } finally {
    // Only the random schema created by this script can be removed.
    assert.match(schema, /^qa_classrooms_[a-f0-9]{16}$/);
    await pool.query(`DROP SCHEMA ${schema} CASCADE`);
    await Promise.all([...pools].map(p=>p.end()));
  }
}
main().catch(e => {console.error('Classroom checks failed:',e.message); process.exitCode=1;});
