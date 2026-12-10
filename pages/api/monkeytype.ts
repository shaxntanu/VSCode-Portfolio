import type { NextApiRequest, NextApiResponse } from 'next';

const MONKEYTYPE_API = 'https://api.monkeytype.com';
const USERNAME = 'shaxntanu';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.MONKEYTYPE_API_KEY;

  const fetchJson = async (endpoint: string, authenticated = false) => {
    if (authenticated && !apiKey) return null;

    try {
      const response = await fetch(`${MONKEYTYPE_API}${endpoint}`, {
        headers: {
          Accept: 'application/json',
          ...(authenticated && apiKey ? { Authorization: `ApeKey ${apiKey}` } : {}),
        },
        cache: 'no-store',
        redirect: 'error',
        signal: AbortSignal.timeout(5000),
      });

      return response.ok ? await response.json() : null;
    } catch {
      return null;
    }
  };

  const [profileData, pbData, statsData, streakData, activityData] = await Promise.all([
    fetchJson(`/users/${USERNAME}/profile`),
    fetchJson('/users/personalBests?mode=time', true),
    fetchJson('/users/stats', true),
    fetchJson('/users/streak', true),
    fetchJson('/users/currentTestActivity', true),
  ]);

  const responseData: Record<string, unknown> = {};

  if (profileData?.data) {
    responseData.profile = {
      name: profileData.data.name,
      uid: profileData.data.uid,
      xp: profileData.data.xp,
      streak: profileData.data.streak,
      maxStreak: profileData.data.maxStreak,
      details: profileData.data.details,
      personalBests: profileData.data.personalBests,
      typingStats: profileData.data.typingStats,
      testActivity: profileData.data.testActivity,
      allTimeLbs: profileData.data.allTimeLbs,
    };
  }

  if (pbData?.data) responseData.personalBests = pbData.data;
  if (statsData?.data) responseData.typingStats = statsData.data;
  if (streakData?.data) responseData.streak = streakData.data;
  if (activityData?.data) responseData.testActivity = activityData.data;

  if (Object.keys(responseData).length === 0) {
    return res.status(502).json({ error: 'Unable to fetch data from MonkeyType' });
  }

  return res.status(200).json(responseData);
}
