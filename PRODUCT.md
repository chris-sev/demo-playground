# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: Auth0 Heroes, solutions engineers, and regional teams who run a developer event without Developer Relations in the room. They land on the site days or hours before a meetup, booth, talk, or workshop and need to pick something to run and get it working on their own.

Secondary: Auth0 Developer Relations advocates choosing what to bring to their next event, and leadership and partner teams looking at what DevRel has built.

## Product Purpose

DevRel Toolbox is the library of what an Auth0 developer event needs: demos, demo apps, workshops, presentations, agent skills, and event playbooks. Success means two things at once: someone can pick an entry and run it at their event with no DevRel help, and the site shows leadership and other teams the body of work DevRel maintains.

## Positioning

Every entry was built and run at real events by Auth0's own advocates, and each one says what it takes to stand up: Auth0 tenant requirements, hardware, setup steps, and time. Official hello-world snippets live on developer.auth0.com; DevRel Toolbox is the event-ready layer above them.

## Operating Context

- Entries are markdown files in `content/` (demos, presentations, skills, event playbooks; workshops planned), one file per entry. Screenshots live in `public/shots/<slug>/`.
- New entries arrive through GitHub issue templates and pull requests. Maintainers turn a complete issue into a content file.
- Visitors use it before an event to choose and prepare, and sometimes at the event on a laptop or phone.
- Planned entries, not yet built: Sam Bellen's Agent Gateway demo (due 2026-12-14), Michael Liendo's post-re:Invent lab workshop, Daizen Ikehara's FGA demo. The founder build cohort playbook is a draft until its first run.

## Capabilities and Constraints

- Next.js site, deployed on Vercel from `main`. Live at auth0-showcase.vercel.app and auth0demos.com.
- The repository is on Michael Liendo's personal GitHub for now and will move to an Auth0 organization later.
- Presentation decks are internal-only; the site links to them, and viewing needs a work Google account. Everything else on the site is public.
- `draft: true` hides an entry on the production deploy and shows it in development and previews.
- Launch: 2027-01-15.

## Brand Commitments

- The product name is **DevRel Toolbox**.
- Never use the word "field" in any name or copy. At Auth0, "field" means sales.
- Auth0's purple and orange palette stays.

## Evidence on Hand

- 9 demos with real screenshots in `public/shots/`, 2 agent skills, 1 draft example presentation.
- Walkthrough videos: none yet (0 of 9 demos).
- "Seen at" events are recorded for 5 of 9 demos.
- No testimonials, usage numbers, or attendance figures are on the site. Do not invent them.

## Product Principles

1. The entry is the product: what it is, what it needs, and how to run it come before anything about the site itself.
2. Written for someone running an event alone: no insider shorthand, and every prerequisite is stated up front.
3. A library that grows by adding a file: new kinds and entries fit without a redesign.
4. Proof by doing: show real screenshots and the events each entry ran at, not claims.

## Accessibility & Inclusion

WCAG AA contrast (4.5:1 for text), 44px minimum touch targets, and full keyboard use. These are already set in DESIGN.md §8.
