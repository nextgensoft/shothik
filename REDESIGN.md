# Shothik local redesign and migration handoff

## Public website

The original landing page gave a moving ticker, a large map, dense filters and repeated submission prompts competing prominence. It also displayed a fixed 98% score and a fallback of 64 active upazilas. The new design puts reporting first, follows with national counts from heatmap data, then shows the feed and district explorer. A custom riverfront illustration, speech bubble checkmark and green actions carry the Bangladesh identity. Bangla remains the default.

The homepage and shared navigation received the most extensive changes. Secondary pages share shorter introductions, typography and spacing. Admin workflows, backend and database were outside this pass. Review the remaining legacy text, especially privacy and verification claims, against actual server, proxy and data retention behavior before publication. Check older favicon and social artwork against the new mark.

## Local review

Run `npm run dev -- --hostname 127.0.0.1 --port 3000` in frontend and open http://localhost:3000 with Rancher backend running. This uses the existing local API on port 5100. Local writes may affect real data. Use an isolated test database for submission and moderation tests.

Chrome checks covered the homepage at 375, 768 and 1280 pixels, Bangla light mode, English dark mode on mobile, reduced motion, first keyboard focus and mobile widths for report, directory, statistics, heatmap, feedback, guide, legal and privacy. TypeScript, ESLint on modified TSX and the production build passed. Full keyboard navigation, screen reader tests and end-to-end writes remain open. Text search and map selection still filter the current page of reports. Plan server-side search and district filtering before the feed grows.

## Existing deployment

Rancher runs shothik_frontend on 5200, shothik_backend on 5100, shothik_db on 5432 and shothik_tunnel. The local Cloudflare configuration routes shothik.com and www to the frontend and backend, api and server subdomains to the backend. Compose builds the client with https://backend.shothik.com/api/v1. Hover registration and Cloudflare DNS are owner-reported. Verify live records and account ownership before changes.

## Later migration sequence

1. Confirm the exact GitHub owner and repository URL for “shortik”. The domain uses “shothik”. Verify private visibility and check for existing commits. Review history for secrets and sensitive seed data before pushing. Keep environment files, tunnel credentials and database exports out of Git.
2. Inventory backend processes, authentication, CORS, rate limits, event streams and Prisma migrations. Decide how the API, persistent PostgreSQL and SSE will run with Vercel. Test reconnects and timeouts. Review logging and data residency before moving reports.
3. Back up PostgreSQL and rehearse restore in isolation. Compare row counts and migrations. Configure separate preview credentials and an isolated preview database. Set the Vercel frontend root to frontend and configure API URLs for browser and server builds. Replace Docker-only hostnames where needed.
4. Test preview routing, translations, filters, reports, voting, directory, feedback, moderation and live updates. Verify metadata, redirects and TLS. Snapshot current DNS including mail records. Keep Rancher available during cutover.
5. Schedule a write freeze or sync for the final database copy. Verify counts, switch only the intended web and API records, monitor errors and reconcile writes before any rollback. Retire the tunnel only after the replacement is stable.
