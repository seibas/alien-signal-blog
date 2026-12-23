import { NextResponse } from 'next/server';
import { deletePost } from '@/lib/db';
import { applyRateLimit, rateLimitResponse } from '@/lib/rateLimit';
import { requireAuth } from '@/lib/auth';

export async function DELETE(request) {
  // Only a logged-in admin can use this route.
  const authError = await requireAuth(request);
  if (authError) return authError;

  // Apply rate limiting
  const rateLimitResult = await applyRateLimit(request);
  if (!rateLimitResult.success) {
    return rateLimitResponse(rateLimitResult.reset);
  }

  try {
    const { slug } = await request.json();

    if (!slug) {
      return NextResponse.json(
        { error: 'Post slug is required' },
        { status: 400 }
      );
    }

    await deletePost(slug);

    return NextResponse.json({
      success: true,
      message: 'Post deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting post:', error);
    return NextResponse.json(
      { error: 'Failed to delete post', details: error.message },
      { status: 500 }
    );
  }
}
