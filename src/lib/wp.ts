import { WP_API_URL } from 'astro:env/server';

/**
 * Minimal types for the WordPress REST API responses we use.
 * The API returns far more than this - we only model what the starter
 * renders. Add fields as you need them.
 */
export interface WPRendered {
  rendered: string;
}

export interface WPMedia {
  source_url: string;
  alt_text: string;
  media_details?: {
    width: number;
    height: number;
  };
}

export interface WPTerm {
  id: number;
  name: string;
  slug: string;
  taxonomy: string;
}

export interface WPPost {
  id: number;
  slug: string;
  date: string;
  link: string;
  title: WPRendered;
  excerpt: WPRendered;
  content: WPRendered;
  _embedded?: {
    author?: Array<{ name: string }>;
    'wp:featuredmedia'?: WPMedia[];
    'wp:term'?: WPTerm[][];
  };
}

export interface SiteInfo {
  name: string;
  description: string;
}

// Normalise the configured base (strip any trailing slash).
const API = WP_API_URL.replace(/\/+$/, '');

function endpoint(path: string, params: Record<string, string | number> = {}): string {
  const url = new URL(API + path);
  // Always embed related resources (author, featured image, terms) so we can
  // render them without extra round trips.
  url.searchParams.set('_embed', '1');
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, String(value));
  }
  return url.toString();
}

/**
 * Fetch every published post, following REST pagination.
 * WordPress caps per_page at 100 and reports the page count in the
 * X-WP-TotalPages response header, so we loop until we have them all.
 */
export async function getAllPosts(): Promise<WPPost[]> {
  const perPage = 100;
  const first = await fetch(endpoint('/posts', { per_page: perPage, page: 1 }));
  if (!first.ok) {
    throw new Error(`Failed to fetch posts from ${API} (HTTP ${first.status})`);
  }
  const totalPages = Number(first.headers.get('X-WP-TotalPages') ?? '1');
  const posts = (await first.json()) as WPPost[];

  for (let page = 2; page <= totalPages; page++) {
    const res = await fetch(endpoint('/posts', { per_page: perPage, page }));
    if (res.ok) {
      posts.push(...((await res.json()) as WPPost[]));
    }
  }
  return posts;
}

/** Fetch a single post by slug (returns null if not found). */
export async function getPostBySlug(slug: string): Promise<WPPost | null> {
  const res = await fetch(endpoint('/posts', { slug }));
  if (!res.ok) return null;
  const posts = (await res.json()) as WPPost[];
  return posts[0] ?? null;
}

/** Site name + tagline, read from the REST API root (/wp-json). */
export async function getSiteInfo(): Promise<SiteInfo> {
  // The root index lives one level up from /wp/v2.
  const root = API.replace(/\/wp\/v2$/, '');
  try {
    const res = await fetch(root);
    if (!res.ok) return { name: 'Headless Blog', description: '' };
    const data = await res.json();
    return {
      name: data.name ?? 'Headless Blog',
      description: data.description ?? '',
    };
  } catch {
    return { name: 'Headless Blog', description: '' };
  }
}

/* ---------- small helpers for embedded data ---------- */

export function getFeaturedImage(post: WPPost): WPMedia | null {
  const media = post._embedded?.['wp:featuredmedia']?.[0];
  return media?.source_url ? media : null;
}

export function getAuthorName(post: WPPost): string {
  return post._embedded?.author?.[0]?.name ?? '';
}

export function getCategories(post: WPPost): WPTerm[] {
  const groups = post._embedded?.['wp:term'] ?? [];
  return groups.flat().filter((term) => term?.taxonomy === 'category');
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}
