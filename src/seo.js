// Title and description of every page (search results, browser tab, link previews).
// The build writes them into the HTML of each page (see vite.config.js), and App.jsx
// updates them when someone moves between pages inside the site.
export const SITE_URL = 'https://santaluzfilms.com'
export const SITE_NAME = 'Santa Luz'
export const SHARE_IMAGE = `${SITE_URL}/video/hero-poster.jpg`

export const PAGES = {
  '/': {
    title: 'Santa Luz | Documentary & Brand Film Studio',
    description:
      'Santa Luz is a creative/storytelling studio based in Chattanooga, Tennessee, and Los Angeles, creating documentaries and commissioned films devoted to the story.',
  },
  '/films': {
    title: 'Films | Santa Luz Documentary & Commissioned Work',
    description:
      'Explore documentaries and commissioned films by Santa Luz, a creative/storytelling studio bringing brand and institutional stories to light.',
  },
  // PENDING: final wording not provided yet. Neutral placeholder (home's description) so
  // no unapproved copy goes live; replace both with the real title and description.
  '/services': {
    title: 'Services | Santa Luz',
    description:
      'Santa Luz is a creative/storytelling studio based in Chattanooga, Tennessee, and Los Angeles, creating documentaries and commissioned films devoted to the story.',
  },
  '/about': {
    title: 'About Santa Luz | A Storytelling Studio',
    description:
      'Learn about Santa Luz, a creative/storytelling studio shaping stories from the ground up, creating documentaries and commissioned films for brands and institutions.',
  },
  '/contact': {
    title: "Let's Talk | Start a Project with Santa Luz",
    description:
      'Ready to bring your story to light? Get in touch with Santa Luz to start a documentary or commissioned film project.',
  },
}

const escapeHtml = (text) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export function pageUrl(path) {
  return path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`
}

// The <title> and meta tags for one page, as HTML text.
export function seoTags(path) {
  const { title, description } = PAGES[path] ?? PAGES['/']
  const t = escapeHtml(title)
  const d = escapeHtml(description)
  const url = pageUrl(path)
  return [
    `<title>${t}</title>`,
    `<meta name="description" content="${d}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:title" content="${t}" />`,
    `<meta property="og:description" content="${d}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${SHARE_IMAGE}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${t}" />`,
    `<meta name="twitter:description" content="${d}" />`,
    `<meta name="twitter:image" content="${SHARE_IMAGE}" />`,
  ].join('\n    ')
}
