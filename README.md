# Astro + Headless WordPress Starter

A reusable starter that turns any WordPress site into a fast, static blog using [Astro](https://astro.build). WordPress stays as your editor and content store. Astro reads the WordPress REST API at build time and renders every post as static HTML. There is no PHP, no database, and no server running in production - just files.

**The stack this starter is built for:**

- **WordPress backend on [InstaWP](https://instawp.com)** - spin up a real WordPress site in seconds, from the browser or the CLI.
- **Astro front on [InstaPods](https://instapods.com)** - deploy the built site with one command for a flat $3/mo. No vendor adapters, no cold starts.

You can host the pieces anywhere, but this pairing is the fastest path from zero to a live headless blog.

## What you get

- Static (SSG) output - the live site is plain HTML, CSS, and images.
- A post list on the home page, with featured images and excerpts.
- A page per post at `/blog/<slug>/`, rendered from the WordPress REST API.
- Featured images, author, categories, and dates pulled via `_embed`.
- Pagination handled for you (the client follows `X-WP-TotalPages`).
- Sensible styling for WordPress block content (headings, lists, quotes, images, code).
- One config value: `WP_API_URL`.

## Quickstart

### 1. Create a WordPress backend (InstaWP)

Install the [InstaWP CLI](https://instawp.com), then:

```bash
instawp create --name my-blog
instawp sites creds my-blog   # admin login + magic link
```

That gives you a live WordPress site like `https://my-blog.instawp.site`. Your REST API base is:

```
https://my-blog.instawp.site/wp-json/wp/v2
```

Already have a WordPress site? Skip this step and use its URL.

### 2. Point the starter at it

```bash
cp .env.example .env
# edit .env and set WP_API_URL to your /wp/v2 base
```

### 3. Run it

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # outputs the static site to ./dist
```

### 4. Deploy the front to InstaPods

```bash
curl -fsSL https://instapods.com/install.sh | sh   # one time
npm run build
cd dist && instapods deploy my-blog --preset static
```

You get a live URL with HTTPS in about two seconds. Add a custom domain with a CNAME and SSL auto-provisions.

## How it works

```
WordPress (InstaWP)  --REST API-->  Astro build  -->  static HTML  -->  InstaPods
   you write here                    runs once          ships here
```

- `src/lib/wp.ts` - a small typed client for the WordPress REST API.
- `src/pages/index.astro` - fetches all posts, renders the list.
- `src/pages/blog/[slug].astro` - one static page per post via `getStaticPaths`.
- `src/layouts/Base.astro` - shared shell, pulls the site name and tagline.
- `src/styles/global.css` - base styles plus a `.wp` block for rendered content.

### Updating content

The site is built once, so a new or edited post goes live after the next build. Re-run the build and redeploy, or wire a WordPress "on publish" webhook to a rebuild. For always-fresh content you can switch Astro to SSR, but for a blog, rebuilding is cheaper and faster for readers.

## Building it with Claude Code (optional)

This starter was built by driving [Claude Code](https://claude.com/claude-code) as a harness: create the WordPress site, scaffold Astro, wire the REST client, deploy. You can reproduce it with any tool you like. Claude Code just makes the loop faster. The point is the architecture, not the editor.

It also reflects how the two layers divide up. WordPress is the human layer: writers edit content in a CMS. Astro is the agent layer: the design, layout, and templates are code, so an AI agent can reshape the frontend on request while the content underneath stays put.

## License

MIT. Use it, fork it, ship it.
