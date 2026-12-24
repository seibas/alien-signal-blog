'use client';

import Link from "next/link";
import Image from "next/image";
import { useTranslation } from "../hooks/useTranslation";
import { AlienMark } from "./AlienWordmark";

/**
 * One post in a list. The whole block is a link.
 * size: "large" for the latest post on the home, "row" for lists.
 */
export default function PostCard({ post, size = 'row', priority = false }) {
  const { t } = useTranslation();

  // The excerpt as plain text. If it is only a picture, use the first line of text.
  const getCleanExcerpt = () => {
    const excerpt = post.excerpt || '';
    // If excerpt is image markdown, try to get first non-image text from blocks/content
    const imageRegex = /^!\[.*\]\(.*\)$/;
    if (imageRegex.test(excerpt.trim())) {
      // Try blocks (new format)
      if (Array.isArray(post.blocks)) {
        for (const block of post.blocks) {
          if (block.type === 'text') {
            const lines = block.value.split(/\n+/).map(l => l.trim()).filter(Boolean);
            for (const line of lines) {
              if (!imageRegex.test(line)) return line;
            }
          }
        }
      }
      // Try content (old format)
      if (post.content) {
        const contentArr = Array.isArray(post.content) ? post.content : post.content.split(/\n+/);
        for (const line of contentArr) {
          if (!imageRegex.test(line.trim())) return line.trim();
        }
      }
      return '';
    }
    return excerpt.replace(/!\[.*?\]\(.*?\)/g, '').trim();
  };

  // Extract first image from either blocks (new) or content (old)
  const getFirstImage = () => {
    // Check for featured image first
    if (post.featuredImage) {
      return post.featuredImage;
    }
    
    // New format: blocks
    if (Array.isArray(post.blocks)) {
      for (const block of post.blocks) {
        // Check for dedicated image blocks
        if (block.type === 'image' && block.src) {
          return block.src;
        }
        // Check for markdown images in text blocks
        if (block.type === 'text') {
          const imageRegex = /!\[([^\]]*)\]\(([^\)]+)\)/;
          const match = block.value && block.value.match(imageRegex);
          if (match) return match[2];
        }
      }
    }
    // Old format: content
    if (post.content) {
      const contentStr = Array.isArray(post.content) ? post.content.join(' ') : post.content;
      const imageRegex = /!\[([^\]]*)\]\(([^\)]+)\)/;
      const match = contentStr.match(imageRegex);
      if (match) return match[2];
    }
    return null;
  };

  const image = getFirstImage();

  return (
    <article className={`sg-post sg-post--${size}`}>
      <div className="sg-post-cover">
        {image ? (
          <Image
            src={image}
            alt=""
            fill
            priority={priority}
            sizes={size === 'large' ? '(max-width: 859px) 100vw, 560px' : '(max-width: 859px) 100vw, 380px'}
          />
        ) : (
          <AlienMark />
        )}
      </div>
      <div className="sg-post-text">
        <p className="sg-meta">{[post.date, post.readTime].filter(Boolean).join(', ')}</p>
        <h3><Link href={`/blog/${post.slug}`}>{post.title}</Link></h3>
        <p className="sg-post-excerpt">{getCleanExcerpt()}</p>
        <span className="sg-go" aria-hidden="true">{t('readEntryArrow')}</span>
      </div>
    </article>
  );
}
