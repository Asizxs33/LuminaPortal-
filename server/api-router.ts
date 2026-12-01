import type {Express} from 'express';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

// Local preview and the standalone API use the same protected production handlers.
export function mountApi(app: Express) {
  const routes = [
    ['/auth/:action', 'auth/[action].ts'],
    ['/tests', 'tests/index.ts'],
    ['/groups', 'groups/index.ts'],
    ['/tests/:id', 'tests/[id].ts'],
    ['/students', 'students/index.ts'],
    ['/students/:id', 'students/[id].ts'],
    ['/results/user/:userId', 'results/user/[userId].ts'],
    ['/results', 'results/index.ts'],
    ['/questions', 'questions/index.ts'],
    ['/users/coins', 'users/coins.ts'],
    ['/admin/users/grant-coins', 'admin/users/grant-coins.ts'],
    ['/mentor/hint', 'mentor/hint.ts'],
    ['/execute', 'execute.ts'],
  ];
  for (const [route, file] of routes) {
    app.all(`/api${route}`, async (req, res) => {
      try {
        Object.defineProperty(req, 'query', {value: {...req.query, ...req.params}, configurable: true});
        const module = await import(pathToFileURL(path.resolve('api', file)).href);
        await module.default(req, res);
      } catch {
        if (!res.headersSent) res.status(500).json({error: 'API request failed'});
      }
    });
  }
  app.use('/api', (_req, res) => res.status(404).json({error: 'Endpoint not found'}));
}
