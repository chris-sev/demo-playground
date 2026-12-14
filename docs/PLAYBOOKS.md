# Event playbooks: decisions and conventions

How the playbooks in `content/playbooks/` are organized, and the rules for adding or editing one. Decided 2026-12-14 by Auth0 Developer Relations.

## The event ladder

Event types are sized so a reader can pick by scale. The names stay as we already use them.

| Size | Playbook | Shape |
|---|---|---|
| S | Dev Night | Monthly evening open house: pizza, three 5-minute demos, office hours |
| M | Workshop | 60-90 minute hands-on lab, often a series. dev{camp} and virtual labs are variants of this playbook |
| L | Hackathon | Quarterly build day plus demos, or a partner hackathon |
| XL | Camp AI | One-evening flagship, about 300 people |
| Other | Conference talk and booth, Startup dinner, Webinar and livestream, Founder build cohort | Formats outside the ladder |

Naming rules:

- The small meetup is **Dev Night**. Never "Agent Night": WorkOS uses that name.
- Never use the word "field" in any name or copy. At Auth0 it means sales.
- Camp AI means the one-evening flagship only. The multi-day founder program is a separate playbook, "Founder build cohort" (working title, name pending). It stays `draft: true` until its first run.

## Goals

Every playbook says its goal up front. Community formats (Dev Night, talks, webinars, student hackathons) build brand awareness and reach. Camp AI, enterprise conferences, startup dinners and partner events aim at enterprise developers and startups. DevRel measures business results on every event type, Dev Night included, but those numbers stay internal (see below).

## Public versions only

This site is public, and its main readers are Auth0 Heroes, solutions engineers and regional teams running an event with no DevRel person in the room. So every playbook here is the public version. DevRel keeps an internal copy of each one, with costs, results and sources, outside this repo.

A public playbook must not contain:

- Pipeline, attach, sourced or ROI figures, per-event costs, vendor amounts, or budget totals. The only dollar amounts allowed are spending rules an organizer needs (food at about $10 a person and up to $1,000 a night for a Dev Night; a $150 cap per speaker gift).
- Internal links: Slack, Confluence, Airtable, internal Google Docs or Drive, internal marketing systems. Link to public GitHub repos, public demo URLs, and relative Toolbox paths (`/demos/<slug>`, `/playbooks/<slug>`).
- Internal approval chains, executive names, Slack quotes, internal product-positioning guidance, or unresolved internal debates.
- Employee names, except crediting the advocate who ran a past event.
- Placeholders. If something isn't decided, leave it out.

Approvals are written as "Agree the plan and any spend with your DevRel contact before you commit." Measurement is a "What to report back" section: people actually in the room (never registrations or venue totals), registrations, signups through the event's tagged link, demos or labs completed, photos, top feedback, and an event report to the DevRel contact within 2 weeks.

## File format

Frontmatter (all strings unless noted):

```yaml
title: Dev Night
oneLiner: One sentence, what it is and who it is for.
size: S            # S | M | L | XL | Other; sets the order on /playbooks
headcount: 20-80 people
length: 2 hours, one evening
cadence: Monthly
leadTime: 4 weeks
goal: One plain sentence.
audience: Local developers and builders
topics: [events]
seeAlso: [workshop]  # playbook, demo, skill or presentation slugs
draft: false         # true hides it on the production deploy
```

The body is Markdown starting at the first `##` heading, with no H1. Sections, in order: Why run it (including when not to), Format and run of show, What it costs, Timeline, Roles, Content and demos, Promotion, Day-of checklist, Follow-up, What to report back, Past events. Conference talk and booth adds a Booth module and a Talk module after Content and demos. Use tables and `- [ ]` checklists.

## Writing style

Short, direct, practical. Sentence-case headings. No em or en dashes, no "not X but Y" contrasts, no one-line closers, no decorative bold. Copy is edited with the humanizer and unslop passes first, then make-it-skim last.

## Site behavior

- `lib/content.ts` `getPlaybooks()` sorts by size (S, M, L, XL, Other) and hides `draft: true` in production.
- `/playbooks` shows a size ladder above the catalog cards. `/playbooks/<slug>` shows a facts panel (size, people, length, cadence, lead time, audience) and the goal.
- In `app/globals.css`, wide tables scroll sideways under 640px, and GFM checklists show the checkbox with no bullet.

## Open decisions

- The founder build cohort's name, and who pays (DevRel or Startups).
- How hackathon activation is counted (tenants and logins during the event) and who pulls the data.
- How Heroes are reimbursed for Dev Night food.
- Whether webinar replay views count as people reached.
