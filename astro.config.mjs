// @ts-check
import { defineConfig, envField } from 'astro/config';

// This starter renders a headless WordPress site as static HTML.
//
// Output is 'static' (SSG): every page is built once, at build time, by
// reading the WordPress REST API. Nothing runs on the server in production -
// you ship plain HTML, CSS, and images.
export default defineConfig({
  // Your final, deployed URL. Used for canonical links and sitemaps.
  // Update this before you go live.
  site: 'https://example.com',

  output: 'static',

  // Typed, validated environment variables (astro:env).
  // WP_API_URL points at the /wp/v2 base of your WordPress REST API.
  // Override it in a .env file - see .env.example.
  env: {
    schema: {
      WP_API_URL: envField.string({
        context: 'server',
        access: 'public',
        default: 'https://astro-headless-demo.instawp.site/wp-json/wp/v2',
      }),
    },
  },
});
