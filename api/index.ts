import type { Request, Response } from 'express';
import app, { ensureHydrated } from '../server.js';

export default async function handler(req: Request, res: Response) {
  await ensureHydrated();
  return app(req, res);
}
