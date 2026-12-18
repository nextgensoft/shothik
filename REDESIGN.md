# Shothik local redesign and migration handoff

## Public website

The original landing page gave a moving ticker, a large map, dense filters and repeated submission prompts competing prominence. It also displayed a fixed 98% score and a fallback of 64 active upazilas. The new design puts reporting first, follows with national counts from heatmap data, then shows the feed and district explorer. A custom riverfront illustration, speech bubble checkmark and green actions carry the Bangladesh identity. Bangla remains the default.

The second pass extends the visual system across the public site and admin workspace. Backend, database, DNS and hosting remain unchanged. Review the remaining legacy text, especially privacy and verification claims, against actual server, proxy and data retention behavior before publication. Check older favicon and social artwork against the new mark.

## Local review

Run `npm run dev -- --hostname 127.0.0.1 --port 3000` in frontend and open http://localhost:3000 with Rancher backend running. This uses the existing local API on port 5100. Local writes may affect real data. Use an isolated test database for submission and moderation tests.

Chrome checks covered the homepage at 375, 768 and 1280 pixels, Bangla light mode, English dark mode on mobile, reduced motion, first keyboard focus and mobile widths for report, directory, statistics, heatmap, feedback, guide, legal and privacy. TypeScript, ESLint on modified TSX and the production build passed. Full keyboard navigation, screen reader tests and end-to-end writes remain open. Text search and map selection still filter the current page of reports. Plan server-side search and district filtering before the feed grows.

## Second pass and local verification

- The standalone complaint page and quick drawer share one four-step form. Check location, office, details and review in both languages. The date and officer are included in the 2,000-character payload limit. Drafts live in component memory only. Closing the drawer or navigating away discards the draft.
- The public directory, feedback, map, statistics, privacy, legal and reporting guide use the shared navigation and visual system. Privacy copy describes visible form behavior. Review any infrastructure or legal claims before publication.
- The admin workspace covers login, overview, reports, directory, locations, CSV import, feedback, analytics, governance and system settings. Governance remains a demo. Moderator notes are scoped to a report and disappear when leaving the page. Static health indicators and response metrics were removed. No live telemetry integration was added.
- Production Chrome checks used intercepted API fixtures and an isolated browser profile. Checked all 19 screens plus the two redirect routes at 375, 768 and 1280 pixels in light mode. Sampled dark mode in Bangla on public pages and three admin screens. Both complaint routes reached confirmation. The standalone flow recovered from a simulated failed POST. Also exercised the dashboard search and mobile menu, report inspector, a simulated status change, CSV preview, officer dialog, information accordion and chart tabs. Checked the correction modal and map preselection in the development preview.
- Local production build, TypeScript, lint on changed TSX and Git whitespace checks passed. No real email, sign-in, report submission, status update or CSV import was performed. Test those against disposable data before release. Admin labels remain primarily English.

## Existing deployment

Rancher runs shothik_frontend on 5200, shothik_backend on 5100, shothik_db on 5432 and shothik_tunnel. The local Cloudflare configuration routes shothik.com and www to the frontend and backend, api and server subdomains to the backend. Compose builds the client with https://backend.shothik.com/api/v1. Hover registration and Cloudflare DNS are owner-reported. Verify live records and account ownership before changes.

## Later migration sequence

1. Confirm the exact GitHub owner and repository URL for “shortik”. The domain uses “shothik”. Verify private visibility and check for existing commits. Review history for secrets and sensitive seed data before pushing. Keep environment files, tunnel credentials and database exports out of Git.
2. Inventory backend processes, authentication, CORS, rate limits, event streams and Prisma migrations. Decide how the API, persistent PostgreSQL and SSE will run with Vercel. Test reconnects and timeouts. Review logging and data residency before moving reports.
3. Back up PostgreSQL and rehearse restore in isolation. Compare row counts and migrations. Configure separate preview credentials and an isolated preview database. Set the Vercel frontend root to frontend and configure API URLs for browser and server builds. Replace Docker-only hostnames where needed.
4. Test preview routing, translations, filters, reports, voting, directory, feedback, moderation and live updates. Verify metadata, redirects and TLS. Snapshot current DNS including mail records. Keep Rancher available during cutover.
5. Schedule a write freeze or sync for the final database copy. Verify counts, switch only the intended web and API records, monitor errors and reconcile writes before any rollback. Retire the tunnel only after the replacement is stable.
