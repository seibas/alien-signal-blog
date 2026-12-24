'use client';

import EditableBlogPost from '@/components/EditableBlogPost';
import { useScrollDepth } from '@/hooks/useScrollDepth';

/**
 * Client component wrapper for blog post content.
 * EditableBlogPost is imported directly, so the text is already in the page
 * when it arrives. Its heavy parts (code colours, editor) still load on demand.
 */
export default function BlogPostContent({ post }) {
  // Track scroll depth for engagement analytics
  useScrollDepth({
    page: `/blog/${post.slug}`,
    enabled: true
  });

  return <EditableBlogPost post={post} />;
}
