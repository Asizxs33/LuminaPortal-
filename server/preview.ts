import express from 'express';
import dotenv from 'dotenv';
import path from 'node:path';
import { existsSync } from 'node:fs';
import {mountApi} from './api-router';

// Run from the repository root. Keep credentials on the server.
dotenv.config({ path: '.env.local', quiet: true });
dotenv.config({ quiet: true });
if (!process.env.DATABASE_URL || !process.env.JWT_SECRET) {
  throw new Error('DATABASE_URL and JWT_SECRET are required in .env.local');
}

const app = express();
app.disable('x-powered-by');
app.use((_req,res,next)=>{res.setHeader("X-Content-Type-Options","nosniff");res.setHeader("X-Frame-Options","DENY");res.setHeader("Referrer-Policy","strict-origin-when-cross-origin");res.setHeader("Permissions-Policy","camera=(), microphone=(), geolocation=()");res.setHeader("Content-Security-Policy","object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'");next();});
app.use(express.json({ limit: '10mb' }));
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

mountApi(app);

const webRoot = path.resolve('react-native-app/dist');
app.use(express.static(webRoot, { extensions: ['html'] }));
app.use((req, res) => {
  if (req.method !== 'GET') return res.sendStatus(405);
  const match = req.path.match(/^\/test\/[^/]+\/(start|take|result|edit|results)$/);
  const file = match ? path.join(webRoot, 'test', '[id]', `${match[1]}.html`) : path.join(webRoot, '+not-found.html');
  if (!existsSync(file)) return res.sendStatus(404);
  return res.status(match ? 200 : 404).sendFile(file);
});
app.listen(4189, '127.0.0.1', () => {
  console.log('Local site and API ready: http://127.0.0.1:4189');
});
