# ReLoop Frontend Design Guidance

- Use `$frontend-design` when creating pages or components, or when visually redesigning an existing screen. Start from the user, task, and product domain; follow the approved ReLoop visual identity.
- Use `$web-design-guidelines` for UX, accessibility, and interface validation reviews. Fetch the current official guidelines as required by that skill before each review.
- Preserve the existing Next.js architecture, route ownership, API contracts, business behavior, and ReLoop brand. Treat visual polish as separate from functional usability and accessibility requirements.
- Prefer existing reusable components, CSS tokens, typography, and layout patterns. Avoid unnecessary dependencies and excessive animation; respect reduced-motion preferences, keyboard access, and visible focus.
- Keep interface copy clear for Chinese-speaking cross-border merchants; maintain the established Chinese/English behavior where a workflow supports both.
- Visual-design tasks must not modify backend APIs, database logic or schemas, persistence, or authentication. Raise contract or behavior changes separately with the owning teammate.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
