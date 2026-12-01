import { randomBytes, randomUUID } from 'node:crypto';
import { Pool } from '../_lib/db';
import { secure } from '../_lib/secure';
import { session } from '../_lib/session';
import { isStaff } from '../_lib/permissions';
import { canReadTest } from '../_lib/test-versions';
import type { VercelRequest, VercelResponse } from '../_lib/http';

const pool = new Pool({connectionString: process.env.DATABASE_URL, ssl: {rejectUnauthorized: true}});
const newCode = () => randomBytes(6).toString('hex').toUpperCase();
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function handler(req: VercelRequest, res: VercelResponse) {
  const actor = session(req)!;
  const staff = isStaff(actor.role);
  const body = req.body || {};
  const id = req.query.id;
  if (id !== undefined && (typeof id !== 'string' || !uuid.test(id))) return res.status(400).json({error: 'Топ идентификаторы жарамсыз.'});

  if (req.method === 'POST' && body.action === 'join') {
    if (actor.role !== 'student') return res.status(403).json({error: 'Топқа оқушы аккаунтымен кіріңіз.'});
    const code = typeof body.code === 'string' ? body.code.replace(/[\s-]/g, '').toUpperCase() : '';
    if (!/^[A-F0-9]{12}$/.test(code)) return res.status(400).json({error: '12 таңбалы шақыру кодын тексеріңіз.'});
    const joined = await pool.query(`INSERT INTO classroom_members(classroom_id,student_id)
      SELECT c.id,$2 FROM classrooms c JOIN users u ON u.id=c.teacher_id
      WHERE c.invite_code=$1 AND c.archived_at IS NULL AND u.deleted_at IS NULL
      ON CONFLICT DO NOTHING RETURNING classroom_id`, [code, actor.id]);
    if (!joined.rowCount) {
      const member = await pool.query(`SELECT c.id FROM classrooms c JOIN classroom_members cm ON cm.classroom_id=c.id
        WHERE c.invite_code=$1 AND c.archived_at IS NULL AND cm.student_id=$2`, [code, actor.id]);
      if (!member.rowCount) return res.status(404).json({error: 'Код табылмады немесе топ жабылған. Мұғалімнен жаңа код сұраңыз.'});
    }
    return res.json({success: true});
  }

  if (req.method === 'GET' && !id) {
    const groups = await pool.query(`SELECT c.id,c.name,c.created_at,u.name AS teacher_name,
      CASE WHEN $3 THEN c.invite_code END AS invite_code,
      (SELECT count(*)::int FROM classroom_members cm WHERE cm.classroom_id=c.id) AS member_count,
      (SELECT count(*)::int FROM classroom_tests ct JOIN tests t ON t.id=ct.test_id
        WHERE ct.classroom_id=c.id AND ($3 OR t.is_published)) AS test_count
      FROM classrooms c JOIN users u ON u.id=c.teacher_id
      WHERE c.archived_at IS NULL AND u.deleted_at IS NULL AND
        (($3 AND (c.teacher_id=$1 OR $2)) OR
        (NOT $3 AND EXISTS(SELECT 1 FROM classroom_members cm WHERE cm.classroom_id=c.id AND cm.student_id=$1)))
      ORDER BY c.created_at DESC`, [actor.id, actor.role === 'admin', staff]);
    return res.json(groups.rows);
  }

  if (req.method === 'POST' && !id && staff && body.action === 'create') {
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    if (!name || name.length > 100) return res.status(400).json({error: 'Топ атауы 1–100 таңбадан тұруы керек.'});
    const group = await pool.query('INSERT INTO classrooms(id,teacher_id,name,invite_code) VALUES($1,$2,$3,$4) RETURNING id,name,invite_code', [randomUUID(), actor.id, name, newCode()]);
    return res.status(201).json(group.rows[0]);
  }

  if (!id) return res.status(405).json({error: 'Әрекет қолжетімсіз.'});
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const group = (await client.query('SELECT * FROM classrooms WHERE id=$1 AND archived_at IS NULL FOR UPDATE', [id])).rows[0];
    const manage = group && staff && (actor.role === 'admin' || group.teacher_id === actor.id);
    const member = !staff && group && (await client.query('SELECT 1 FROM classroom_members WHERE classroom_id=$1 AND student_id=$2', [id, actor.id])).rowCount;
    if (!group || (!manage && !member)) {
      await client.query('ROLLBACK');
      return res.status(404).json({error: 'Топ табылмады.'});
    }
    if (req.method === 'GET') {
      const members = manage ? (await client.query(`SELECT u.id,u.name,u.email,cm.joined_at FROM classroom_members cm
        JOIN users u ON u.id=cm.student_id WHERE cm.classroom_id=$1 AND u.deleted_at IS NULL ORDER BY u.name`, [id])).rows : [];
      const tests = (await client.query(`SELECT t.id,t.title,t.subject,t.language,t.is_published,t.round_number,
        (SELECT count(DISTINCT r.user_id)::int FROM results r JOIN classroom_members cm ON cm.student_id=r.user_id
          WHERE cm.classroom_id=$1 AND r.test_id=t.id) AS completed_count
        FROM classroom_tests ct JOIN tests t ON t.id=ct.test_id
        WHERE ct.classroom_id=$1 AND ($2 OR t.is_published) ORDER BY ct.assigned_at DESC`, [id, !!manage])).rows;
      await client.query('COMMIT');
      return res.json({id: group.id, name: group.name, invite_code: manage ? group.invite_code : undefined, members, tests});
    }
    if (req.method !== 'POST' || !manage) {
      await client.query('ROLLBACK');
      return res.status(403).json({error: 'Топты тек мұғалім басқарады.'});
    }
    switch (body.action) {
      case 'rotate-code':
        await client.query('UPDATE classrooms SET invite_code=$1 WHERE id=$2', [newCode(), id]);
        break;
      case 'remove-member':
        if (!Number.isSafeInteger(body.student_id) || body.student_id < 1) throw new Error('invalid_member');
        await client.query('DELETE FROM classroom_members WHERE classroom_id=$1 AND student_id=$2', [id, body.student_id]);
        break;
      case 'archive':
        await client.query('UPDATE classrooms SET archived_at=now() WHERE id=$1', [id]);
        break;
      case 'assign': {
        if (typeof body.test_id !== 'string' || body.test_id.length > 100) {
          await client.query('ROLLBACK');
          return res.status(400).json({error: 'Тест идентификаторын тексеріңіз.'});
        }
        if (!await canReadTest(client, actor, body.test_id)) {
          await client.query('ROLLBACK');
          return res.status(403).json({error: 'Бұл тестті тағайындауға рұқсат жоқ.'});
        }
        if (!(await client.query('SELECT 1 FROM tests WHERE id=$1', [body.test_id])).rowCount) {
          await client.query('ROLLBACK');
          return res.status(404).json({error: 'Тест табылмады.'});
        }
        await client.query(`INSERT INTO classroom_tests(classroom_id,test_id)
          SELECT $1,t.id FROM tests t JOIN tests source ON source.id=$2
          WHERE t.id=source.id OR (source.language_group IS NOT NULL AND t.language_group=source.language_group)
          ON CONFLICT DO NOTHING`, [id, body.test_id]);
        break;
      }
      case 'unassign':
        if (typeof body.test_id !== 'string') throw new Error('invalid_test');
        await client.query('DELETE FROM classroom_tests WHERE classroom_id=$1 AND test_id=$2', [id, body.test_id]);
        break;
      default:
        await client.query('ROLLBACK');
        return res.status(400).json({error: 'Белгісіз әрекет.'});
    }
    await client.query('COMMIT');
    return res.json({success: true});
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export default secure(handler, 'groups/index.ts');
