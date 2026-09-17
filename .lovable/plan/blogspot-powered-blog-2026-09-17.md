# Blogspot-powered blog

## What will be built
- Add a new **Blog** page that automatically pulls all published posts from the school’s Blogspot JSON feed.
- Show posts in a responsive, accessible article grid with title, publication date, excerpt, and available cover image.
- Add an individual article page for each post, preserving readable headings, paragraphs, lists, links, and images from the original article.
- Add **Blog** to the desktop menu, mobile menu, and footer so it is easy to reach site-wide.
- Include clear loading/error and empty states, plus links back to the blog and the original post when appropriate.

## Safety and reliability
- Fetch Blogspot data on the server to avoid browser access restrictions and keep page rendering dependable.
- Follow the feed’s pagination so all 61 existing posts and future posts can appear.
- Sanitize Blogspot article HTML before displaying it, removing scripts, embedded trackers, unsafe attributes, and unsupported elements.
- Proxy only approved Blogspot-hosted article images through the website, with lazy loading and safe fallback behavior.
- Keep the Blogspot feed as the source of truth; no duplicated blog records will be added to the built-in admin.

## Search and sharing
- Give the blog index and each article unique titles, descriptions, canonical links, Open Graph metadata, and article structured data.
- Generate stable local article URLs from the Blogspot post ID and title so renamed posts remain addressable.

## Verification
- Confirm the newest and older paginated posts appear.
- Open an article containing formatted text and images, and verify unsafe markup is removed.
- Check navigation, article cards, and article pages on desktop and mobile.
- Confirm missing posts and temporary feed failures produce useful messages without breaking the rest of the site.

## Technical details
- Add a server-side Blogspot feed adapter and normalized blog-post type.
- Add `/blog` and `/blog/$slug` content routes plus a restricted same-origin image route.
- Cache feed responses briefly to avoid unnecessary Blogspot requests while keeping new posts reasonably fresh.
