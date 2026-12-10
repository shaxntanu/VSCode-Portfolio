import { fetcher as leetCodeFetcher, LeetCode } from 'leetcode-query';
import { getCached, setCached } from './cache';
import type {
  LeetCodeUserResponse,
  LeetCodeRecentSubmissionsResponse,
} from './types';

const LEETCODE_USERNAME = 'shaxntanu';
const CACHE_KEY_USER = 'leetcode_user_data_v2';
const CACHE_KEY_SUBMISSIONS = 'leetcode_recent_submissions';
const LEETCODE_REQUEST_TIMEOUT_MS = 8000;
const USER_FAILURE_CACHE_MS = 30_000;
let userRequest: Promise<LeetCodeUserResponse | null> | null = null;
let userFailureCachedUntil = 0;

// The upstream library does not set a request timeout. Bound its network calls
// so a temporary LeetCode outage cannot stall static generation indefinitely.
leetCodeFetcher.set(async (input, init) => {
  try {
    return await fetch(input, {
      ...init,
      signal: AbortSignal.timeout(LEETCODE_REQUEST_TIMEOUT_MS),
    });
  } catch {
    // LeetCode-Query's constructor does not handle rejected initialization
    // requests, so return a failed response for its own error handling.
    return new Response(null, { status: 503, statusText: 'LeetCode upstream unavailable' });
  }
});

let leetcode: LeetCode | null = null;
const getLeetCodeClient = () => leetcode ??= new LeetCode();

/**
 * Fetch user profile and solving statistics from LeetCode
 * Uses server-side caching to avoid repeated API calls
 */
export async function fetchLeetCodeUser(): Promise<LeetCodeUserResponse | null> {
  // Check cache first
  const cached = getCached<LeetCodeUserResponse>(CACHE_KEY_USER);
  if (cached) {
    return cached;
  }

  if (Date.now() < userFailureCachedUntil) return null;
  if (userRequest) return userRequest;

  userRequest = (async () => {
    try {
      // Fetch user data using leetcode-query
      // This returns UserProfile type which includes matchedUser and recentSubmissionList
      const userData = await getLeetCodeClient().user(LEETCODE_USERNAME);

      if (!userData || !userData.matchedUser) {
        userFailureCachedUntil = Date.now() + USER_FAILURE_CACHE_MS;
        return null;
      }

      // Transform to our response format
      const response: LeetCodeUserResponse = {
        data: {
          allQuestionsCount: (userData.allQuestionsCount || []).map((questionCount) => ({
            difficulty: questionCount.difficulty,
            count: questionCount.count,
          })),
          matchedUser: {
            username: userData.matchedUser.username || LEETCODE_USERNAME,
            submitStats: {
              acSubmissionNum: (userData.matchedUser.submitStats?.acSubmissionNum || []).map((stat: any) => ({
                difficulty: stat.difficulty as 'All' | 'Easy' | 'Medium' | 'Hard',
                count: stat.count,
                submissions: stat.submissions
              }))
            },
            profile: {
              realName: userData.matchedUser.profile?.realName,
              userAvatar: userData.matchedUser.profile?.userAvatar || '',
              userSlug: userData.matchedUser.username || LEETCODE_USERNAME
            }
          }
        }
      };

      // Cache the response
      setCached(CACHE_KEY_USER, response);
      userFailureCachedUntil = 0;
      return response;
    } catch (error) {
      console.error('Error fetching LeetCode user data:', error);
      leetcode = null;
      userFailureCachedUntil = Date.now() + USER_FAILURE_CACHE_MS;
      return null;
    } finally {
      userRequest = null;
    }
  })();

  return userRequest;
}

/**
 * Fetch recent submissions from LeetCode
 * Uses server-side caching to avoid repeated API calls
 */
export async function fetchRecentSubmissions(limit: number = 10): Promise<LeetCodeRecentSubmissionsResponse | null> {
  // Check cache first
  const cached = getCached<LeetCodeRecentSubmissionsResponse>(CACHE_KEY_SUBMISSIONS);
  if (cached) {
    return cached;
  }

  try {
    // Fetch user data which includes recent submissions
    const userData = await getLeetCodeClient().user(LEETCODE_USERNAME);
    
    if (!userData || !userData.recentSubmissionList) {
      // Return empty array structure instead of null
      return {
        data: {
          recentAcSubmissionList: []
        }
      };
    }

    // The recent_submissions() method returns RecentSubmission[] directly
    // But user() method has recentSubmissionList in the response
    const submissions = userData.recentSubmissionList.slice(0, limit);

    // Transform to our response format
    const response: LeetCodeRecentSubmissionsResponse = {
      data: {
        recentAcSubmissionList: submissions.map((sub: any) => ({
          title: sub.title || '',
          titleSlug: sub.titleSlug || '',
          status: sub.statusDisplay || 'Accepted',
          lang: sub.lang || '',
          // Try to infer difficulty from the title or default to Medium
          difficulty: 'Medium' as 'Easy' | 'Medium' | 'Hard',
          timestamp: sub.timestamp ? parseInt(sub.timestamp) : Date.now()
        }))
      }
    };

    // Cache the response
    setCached(CACHE_KEY_SUBMISSIONS, response);
    return response;
  } catch (error) {
    console.error('Error fetching LeetCode recent submissions:', error);
    leetcode = null;
    // Return empty array instead of null
    return {
      data: {
        recentAcSubmissionList: []
      }
    };
  }
}
