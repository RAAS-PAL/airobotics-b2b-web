@AGENTS.md

# AI Robotics

B2B marketing site for autonomous commercial robots, sold as AI Robotics, quote-only — no
prices on the site. Eight machines: six cleaning robots (L3, L4, L50, SP50, S5, V3) and, since
2026-11-20, two pallet-handling machines (APX20 pallet truck, AR15 reach truck).

**Before starting work, read [docs/project-context.md](docs/project-context.md).** It
covers the stack, the design system, how robot content is wired, and the environment
gotchas — enough to make a correct change without re-reading the codebase.
[docs/README.md](docs/README.md) indexes the rest.

Three things that bite immediately:

- **The dev server port moves between sessions.** The user keeps their own `next dev`
  running. Find the live port from the "Another next dev server is already running"
  error before smoke-testing — don't assume, don't start a second server.
- **Never invent a specification.** If a manufacturer doesn't publish a figure, it
  stays `—`.
- **Supply a commit message with every change.** The user runs the commits.

## Visual style (owner's design, 2026-11-20, branch `redesign/catalogue`)

The site follows the owner's catalogue design,
`../design-exploration/ai-robotics-catalogue-preview.html`: a dark product
catalogue (slate panels, one orange accent, IBM Plex Sans bold in sentence
case, 5px corners), not a brochure. Its styles are `app/catalogue.css`; the
tokens are in `app/globals.css`. Build new sections from the `c-` classes and
`.btn`, and check the result against the design file. The home page follows
the design section for section; the other pages share its header, footer,
palette, cards and buttons.

House rules from the 2026-11-20 clean-up pass (Impeccable + the Apple design
skill); keep to them in new work:

- No small label above a heading. The heading says it.
- Monospace is for figures (specs, stats). Labels are the body face, in
  sentence case; nothing is set in capitals.
- No thick coloured stripe down one side of a panel, card or list row.
- Icons are drawn (`components/icons.tsx`), never arrow or symbol characters.
  `Arrowed` puts an arrow after link text and keeps it with the last word.
- Hover styles sit inside `@media (hover: hover)`; anything pressable has
  `.press` and is at least 44px tall.
- Motion: the video player grows out of the poster pressed; picking a
  cleaning job slides the cards that stay (a view transition); the tick draws
  once when a quote is sent. Typing in the search box does not animate, and
  nothing moves under reduced motion.
- Orange means "press this" or "this is chosen". Headings and labels are
  never orange. The quote panel that closes each page is the one region set
  on orange.
- Sections sit further apart (40–64px) than a heading sits from its content
  (16px). Nothing is set under 12px (11px for card tags on phones).
- "/" focuses the search box. A clip that cannot load says so in the player.

- The Thai for the catalogue strings (`CATALOGUE.*`, `ROBOT.*.fit`,
  `ROBOT.*.summary`) is a developer draft, not yet reviewed by the translator.
- Adding a robot: see "Adding a robot" in `docs/project-context.md`.
