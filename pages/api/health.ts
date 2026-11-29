import type { NextApiRequest, NextApiResponse } from 'next';
import { publicSystemHealth, readVercelUsage } from '@/lib/health/server';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'method not allowed' });
  }
  if (req.query.usage === '1') return res.status(200).json(await readVercelUsage());
  return res.status(200).json(publicSystemHealth());
}
