/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import 'dotenv/config';
import path from 'path';
import { dbPool, verifyDatabaseConnection } from './config/db.js';
import sipelakRoutes from './routes/sipelakRoutes.js';

export function createApiApp() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));
  app.use('/uploads', express.static(path.resolve('uploads')));

  app.get('/api/health', async (_req, res) => {
    try {
      await dbPool.query('SELECT 1');
      res.json({ status:'ok', service:'SIPELAK BABEL API', database:'connected', timestamp:new Date().toISOString() });
    } catch (error) {
      res.status(503).json({ status:'error', service:'SIPELAK BABEL API', database:'unavailable' });
    }
  });

  app.use('/api', sipelakRoutes);
  return app;
}

async function startServer() {
  await verifyDatabaseConnection();
  console.log('Connected to MySQL database db_sipelak_babel.');
  const app = createApiApp();
  const port = Number(process.env.PORT) || 3001;
  const server = app.listen(port, '0.0.0.0', () => console.log(`SIPELAK BABEL API running at http://localhost:${port}`));
  for (const signal of ['SIGINT','SIGTERM']) process.once(signal, () => server.close(() => void dbPool.end()));
}

startServer().catch(async (error) => { console.error('Failed to start SIPELAK API:', error.message); await dbPool.end().catch(()=>{}); process.exitCode=1; });
