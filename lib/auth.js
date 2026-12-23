import { jwtVerify } from 'jose';

// The secret must come from the environment (set on Vercel). No fallback:
// a fallback written in the code would be readable by anyone.
function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) return null;
  return new TextEncoder().encode(secret);
}

/**
 * Verify JWT token
 * @param {string} token - JWT token to verify
 * @returns {Promise<boolean>} - True if valid, false otherwise
 */
export async function verifyToken(token) {
  try {
    const secret = getJwtSecret();
    if (!secret) return false;
    const { payload } = await jwtVerify(token, secret);
    return payload.admin === true;
  } catch (error) {
    return false;
  }
}

/**
 * Get token from request headers
 * @param {Request} request - Next.js request object
 * @returns {string|null} - Token or null
 */
export function getTokenFromRequest(request) {
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.substring(7);
}

/**
 * Middleware to verify admin authentication
 * Use this in API routes that require admin access
 * @param {Request} request - Next.js request object
 * @returns {Promise<NextResponse|null>} - Error response or null if authenticated
 */
export async function requireAuth(request) {
  const token = getTokenFromRequest(request);
  
  if (!token) {
    return new Response(
      JSON.stringify({ error: 'Authentication required' }),
      { status: 401, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const isValid = await verifyToken(token);
  
  if (!isValid) {
    return new Response(
      JSON.stringify({ error: 'Invalid or expired token' }),
      { status: 401, headers: { 'Content-Type': 'application/json' } }
    );
  }

  return null; // Authentication successful
}
