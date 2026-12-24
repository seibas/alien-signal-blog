import fs from 'fs';
import path from 'path';

/**
 * Articles written as files.
 *
 * Each article is one Markdown file in content/articles/. Publishing an
 * article means committing its file (and its pictures in
 * public/images/articles/) to the main branch. Vercel then deploys the
 * site with it. No password or key is involved: only people who can push
 * to the repository can publish this way.
 *
 * File format:
 *
 *   ---
 *   slug: my-article
 *   title: My Article
 *   date: 2026-12-24
 *   readTime: 4 min
 *   tags: journey, ai
 *   excerpt: One or two sentences for the lists.
 *   cover: /images/articles/my-article.jpg
 *   coverAlt: What the picture shows
 *   draft: true
 *   ---
 *
 *   A paragraph.
 *
 *   ## A heading
 *
 *   - A list item
 *
 *   ```js
 *   const code = true;
 *   ```
 *
 *   ![What the picture shows](/images/articles/picture.jpg)
 *
 * draft: true keeps the article off the live site. It still shows on
 * Vercel preview deployments and in local development, so it can be
 * checked before it goes live.
 */

const ARTICLES_DIR = path.join(process.cwd(), 'content', 'articles');

function isLiveSite() {
  return process.env.VERCEL_ENV === 'production';
}

function parseFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return { meta: {}, body: raw };
  const meta = {};
  for (const line of match[1].split(/\r?\n/)) {
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    let value = line.slice(idx + 1).trim();
    if (/^".*"$/.test(value) || /^'.*'$/.test(value)) value = value.slice(1, -1);
    if (key) meta[key] = value;
  }
  return { meta, body: match[2] };
}

/**
 * Turn the Markdown body into the blog's blocks.
 * The post page shows each text block as its own paragraph, so every
 * paragraph, heading and list item becomes its own block.
 */
export function markdownToBlocks(body) {
  const blocks = [];
  const lines = body.replace(/\r\n/g, '\n').split('\n');
  let paragraph = [];

  const flush = () => {
    const text = paragraph.join(' ').trim();
    if (text) blocks.push({ type: 'text', value: text });
    paragraph = [];
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    // Code fence
    const fence = trimmed.match(/^```(\w*)\s*$/);
    if (fence) {
      flush();
      const code = [];
      i++;
      while (i < lines.length && !/^```\s*$/.test(lines[i].trim())) {
        code.push(lines[i]);
        i++;
      }
      blocks.push({ type: 'code', language: fence[1] || 'text', value: code.join('\n') });
      continue;
    }

    if (!trimmed) {
      flush();
      continue;
    }

    // Image on its own line
    const image = trimmed.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
    if (image) {
      flush();
      blocks.push({ type: 'image', alt: image[1], src: image[2] });
      continue;
    }

    // Heading: shown in capitals, like the other posts
    const heading = trimmed.match(/^#{1,6}\s+(.*)$/);
    if (heading) {
      flush();
      blocks.push({ type: 'text', value: heading[1].trim().toUpperCase() });
      continue;
    }

    // List item
    const item = trimmed.match(/^[-*]\s+(.*)$/);
    if (item) {
      flush();
      blocks.push({ type: 'text', value: `• ${item[1].trim()}` });
      continue;
    }

    paragraph.push(trimmed);
  }
  flush();
  return blocks;
}

function fileToPost(fileName, raw) {
  const { meta, body } = parseFrontmatter(raw);
  const slug = meta.slug || fileName.replace(/\.md$/, '');
  const blocks = markdownToBlocks(body);
  if (meta.cover) {
    blocks.unshift({ type: 'image', src: meta.cover, alt: meta.coverAlt || meta.title || '' });
  }
  return {
    slug,
    title: meta.title || slug,
    date: meta.date || '',
    readTime: meta.readTime || '',
    tags: (meta.tags || '').split(',').map((t) => t.trim()).filter(Boolean),
    excerpt: meta.excerpt || '',
    cover: meta.cover || '',
    blocks,
    draft: meta.draft === 'true',
    source: 'file',
  };
}

/** All file articles that should show on this deployment, newest first. */
export function getFilePosts() {
  let files = [];
  try {
    files = fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith('.md') && !f.startsWith('_') && f.toLowerCase() !== 'readme.md');
  } catch {
    return [];
  }
  const posts = [];
  for (const file of files) {
    try {
      const post = fileToPost(file, fs.readFileSync(path.join(ARTICLES_DIR, file), 'utf8'));
      if (post.draft && isLiveSite()) continue;
      posts.push(post);
    } catch (error) {
      console.error(`Could not read article ${file}:`, error);
    }
  }
  return posts.sort((a, b) => String(b.date).localeCompare(String(a.date)));
}

export function getFilePostBySlug(slug) {
  return getFilePosts().find((p) => p.slug === slug) || null;
}
