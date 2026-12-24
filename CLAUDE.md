# Alien Signal Blog - Claude Code Workflow

## Publishing as files (preferred)

New posts are Markdown files in `content/articles/`, with their pictures in
`public/images/articles/`. Publishing means merging the file to `main`; no
password or API call is needed. See `content/articles/README.md` for the format.
Always commit a new article with `draft: true` first and check it on the
Vercel preview before going live.

## Quick Commands

### `automated post` or `magic button`
Creates a new blog post with AI-generated metadata.

**How it works:**
1. Ask user for title and content
2. Generate: slug, tags, excerpt, reading time
3. Format content into blocks (text, code, images)
4. Call /api/posts/create to save
5. Confirm success with post URL

### `enhance post [slug]`
Improves an existing post with better tags, excerpt, formatting.

### `translate post [slug]`
Creates Italian version of a post.

---

## Post Structure

```javascript
{
  slug: "url-friendly-slug",           // Auto-generate from title
  title: "Post Title",                  // User provides
  date: "YYYY-MM-DD",                   // Auto: today's date
  readTime: "X min",                    // Auto: calculate from content
  excerpt: "Short description...",      // Auto: first 160 chars or AI summary
  tags: ["tag1", "tag2"],              // Auto: AI suggests based on content
  status: "draft" | "published",        // Default: draft
  blocks: [
    { type: "text", value: "..." },
    { type: "code", language: "javascript", value: "..." },
    { type: "image", src: "/images/...", alt: "..." }
  ]
}
```

---

## Automated Post Workflow

When user says "automated post":

### Step 1: Gather Content
Ask: "What's your post about? Give me:"
- Title (or topic for me to create title)
- Content (raw text, can include code blocks)

### Step 2: Process Content
- Parse content for code blocks (```language ... ```)
- Convert to blocks array
- Detect images (![alt](url))

### Step 3: Generate Metadata
- **slug**: lowercase, hyphens, from title
- **date**: today (YYYY-MM-DD format)
- **readTime**: ~200 words per minute
- **excerpt**: first meaningful paragraph, max 160 chars
- **tags**: extract 3-5 relevant tags from content

### Step 4: Create Post
Write routes need an admin login token. Get one first (the password is the
`ADMIN_PASSWORD` variable; never paste it into chat or commit it):
```bash
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/verify \
  -H "Content-Type: application/json" \
  -d "{\"password\":\"$ADMIN_PASSWORD\"}" | jq -r .token)

curl -X POST http://localhost:3000/api/posts/create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{ ... post data ... }'
```

### Step 5: Confirm
- Show post URL: /blog/[slug]
- Ask if user wants to edit anything

---

## Tag Guidelines
Common tags for this blog:
- Learning: `learning`, `journey`, `beginner`
- Languages: `javascript`, `python`, `react`, `nextjs`
- Topics: `ai`, `web-dev`, `coding`, `tools`
- Meta: `project`, `tutorial`, `tips`

---

## Content Formatting

### Code Blocks
When user writes:
```
Here's some code:
\`\`\`javascript
const x = 1;
\`\`\`
```

Convert to:
```javascript
{
  blocks: [
    { type: "text", value: "Here's some code:" },
    { type: "code", language: "javascript", value: "const x = 1;" }
  ]
}
```

### Images
When user includes `![alt](url)`, convert to image block:
```javascript
{ type: "image", src: "url", alt: "alt" }
```

---

## API Reference

### Create Post
```
POST /api/posts/create
Body: { slug, title, date, readTime, tags, excerpt, blocks }
```

### Update Post
```
POST /api/posts/update
Body: { slug, ...fields to update }
```

### Enhance Post (AI)
```
POST /api/posts/enhance
Body: { content, title? }
Response: { slug, tags, excerpt, readTime }
```

---

## Color Theme
- Primary: Green (#00ff8c)
- Accent: Orange (#ff8c00)
- Background: Flat black (#050706), no glows or gradients
- Titles: Share Tech. Dates and menus: Share Tech Mono. Reading: IBM Plex Sans
- Public pages are styled in `styles/signal.css` (`sg-` classes); `app/globals.css` serves the admin pages
- The Alien Signal lettering is drawn in `lib/scaleSign.js`; only the home shows it moving

---

## Skills Library

Available skills in `.claude/skills/`:

### `blog-design-optimization`
Comprehensive blog design guide with 45+ rules for readability, engagement, and conversions.

**Use when:**
- Optimizing blog typography and layout
- Improving mobile reading experience
- Adding SEO structured data
- Implementing engagement features (progress bar, related posts)

**Audit completed:** January 21, 2026
**Full report:** `.claude/blog-design-audit-2026-01-21.md`

**Applied optimizations:**
- [x] Body font: 18px
- [x] Article width: 680px (optimal line length)
- [x] Line-height: 1.85
- [x] Text contrast: ~18:1
- [x] Touch targets: 48px minimum (WCAG)
- [x] Schema.org BlogPosting JSON-LD
- [x] Blog index metadata
- [x] Related articles section
- [x] Social sharing buttons (Twitter, LinkedIn, Copy)

**Remaining items:**
- [ ] Table of contents for long posts
- [ ] Breadcrumb navigation
- [ ] Reading progress indicator
