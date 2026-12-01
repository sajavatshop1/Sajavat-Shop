import type { Request, Response } from 'express';

let cachedModule: Promise<typeof import('../server.js')> | null = null;

export default async function handler(req: Request, res: Response) {
  try {
    if (!cachedModule) {
      cachedModule = import('../server.js');
    }
    const mod = await cachedModule;
    await mod.ensureHydrated();
    return mod.default(req, res);
  } catch (err: any) {
    cachedModule = null;
    console.error('[Vercel API Fatal]', err);
    res.status(500).json({
      error: err?.message || 'Server initialization failed',
      code: err?.code,
      stack: err?.stack
    });
  }
}
