'use client';

import { useState, useEffect } from 'react';
import PostCard from './PostCard';
import { useTranslation } from '../hooks/useTranslation';

/**
 * Related Posts component
 * Shows posts with matching tags, excluding the current post
 */
export default function RelatedPosts({ currentPost, allPosts }) {
  const { t } = useTranslation();
  const [relatedPosts, setRelatedPosts] = useState([]);

  useEffect(() => {
    if (!currentPost || !allPosts) return;

    // Get current post tags
    const currentTags = Array.isArray(currentPost.tags)
      ? currentPost.tags
      : typeof currentPost.tags === 'string'
      ? currentPost.tags.split(',').map(t => t.trim().toLowerCase())
      : [];

    if (currentTags.length === 0) {
      setRelatedPosts([]);
      return;
    }

    // Find posts with matching tags
    const related = allPosts
      .filter(post => post.slug !== currentPost.slug) // Exclude current post
      .map(post => {
        // Get post tags
        const postTags = Array.isArray(post.tags)
          ? post.tags.map(t => t.toLowerCase())
          : typeof post.tags === 'string'
          ? post.tags.split(',').map(t => t.trim().toLowerCase())
          : [];

        // Count matching tags
        const matchCount = postTags.filter(tag =>
          currentTags.includes(tag)
        ).length;

        return { post, matchCount };
      })
      .filter(item => item.matchCount > 0) // Only posts with at least 1 matching tag
      .sort((a, b) => b.matchCount - a.matchCount) // Sort by most matches first
      .slice(0, 3) // Take top 3
      .map(item => item.post);

    setRelatedPosts(related);
  }, [currentPost, allPosts]);

  if (relatedPosts.length === 0) {
    return null;
  }

  return (
    <section className="related-posts">
      <div className="related-posts-header">
        <h2>{t('relatedTransmissions')}</h2>
      </div>

      <div className="sg-posts">
        {relatedPosts.map(post => (
          <PostCard key={post.slug} post={post} />
        ))}
      </div>
    </section>
  );
}
