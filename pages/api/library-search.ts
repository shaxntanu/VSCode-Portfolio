import type { NextApiRequest, NextApiResponse } from 'next';
import { books } from '@/data/books';

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '4kb',
    },
  },
};

const MAX_QUERY_LENGTH = 500;
const MAX_RESULTS = 20;

const findLocalMatches = (query: string) => {
  const normalizedQuery = query.toLowerCase();

  return books.filter((book) => [
    book.title,
    book.author,
    ...(book.genres || []),
    book.blurb,
  ].some((value) => value.toLowerCase().includes(normalizedQuery)));
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<{ ids?: string[]; error?: string }>
) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const query = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
  if (query.length < 2 || query.length > MAX_QUERY_LENGTH) {
    return res.status(400).json({ error: `Query must be between 2 and ${MAX_QUERY_LENGTH} characters.` });
  }

  const localMatches = findLocalMatches(query);
  const localIds = localMatches.map((book) => book.id);
  const apiKey = process.env.OPENAI_API_KEY;

  // External semantic search stays disabled unless the owner opts in explicitly.
  if (process.env.OPENAI_LIBRARY_SEARCH_ENABLED !== 'true' || !apiKey) {
    return res.status(200).json({ ids: localIds });
  }

  const catalogue = books
    .map((book) => `${book.id} :: ${book.title} :: ${book.author} :: ${book.year} :: ${book.genres?.join(', ') || ''} :: ${book.blurb.slice(0, 160)}`)
    .join('\n');

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      signal: AbortSignal.timeout(8000),
      redirect: 'error',
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: `Match the user's request against the catalogue and return only a JSON object with an "ids" array. Put best matches first and return at most ${MAX_RESULTS} IDs. Return an empty array if nothing fits.\n\nCatalogue:\n${catalogue}`,
          },
          { role: 'user', content: query },
        ],
        response_format: { type: 'json_object' },
        max_tokens: 500,
      }),
    });

    if (!response.ok) return res.status(200).json({ ids: localIds });

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;
    if (typeof content !== 'string') return res.status(200).json({ ids: localIds });

    const parsed: unknown = JSON.parse(content);
    const ids = typeof parsed === 'object' && parsed !== null && 'ids' in parsed && Array.isArray(parsed.ids)
      ? parsed.ids
      : [];
    const validIds = ids
      .filter((id): id is string => typeof id === 'string' && books.some((book) => book.id === id))
      .slice(0, MAX_RESULTS);

    return res.status(200).json({ ids: validIds });
  } catch {
    return res.status(200).json({ ids: localIds });
  }
}
