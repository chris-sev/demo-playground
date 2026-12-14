# Auth0 DevRel Toolbox

Public catalog of runnable **Auth0 demos** and **agent skills**. Home is the catalog. Maintained by Auth0 Developer Advocacy. This is not an official Auth0.com property and it does not replace [Code Samples](https://developer.auth0.com/resources/code-samples).

## Develop

```bash
pnpm install
pnpm dev
```

Content is the source of truth:

- `content/demos/*.md`
- `content/skills/*.md`
- `content/playbooks/*.md`

Add an entry by adding a file. Submit from the site goes to GitHub issue templates in `.github/ISSUE_TEMPLATE/`.

Demo frontmatter uses `title`, `oneLiner` (the description), `author`, `topics`, and `repo`. Write the overview and getting-started instructions under the Markdown headings `## experience` and `## setup`. Add screenshots as numbered WebP files in `public/shots/<slug>/`.

Playbook decisions, naming rules, and the public-safety checklist are in [docs/PLAYBOOKS.md](docs/PLAYBOOKS.md). Playbook frontmatter uses `title`, `oneLiner`, `size` (`S`, `M`, `L`, `XL`, or `Other`), `headcount`, `length`, `cadence`, `leadTime`, `goal`, `audience`, `topics`, `seeAlso`, and optional `draft`. The body is plain Markdown that starts at the first `##` heading. The site is public, so playbooks carry no costs, pipeline numbers, internal links, or internal approvals; DevRel keeps those in its own copies.

Set `video` to a YouTube, Vimeo, or direct MP4 HTTPS URL for a horizontal, roughly two-minute walkthrough of the working app and how to get started. Omit it to show the coming-soon slot. Put additional videos and blog posts in `resources`, a list of `{ title, url }` objects.

Architecture diagrams live in each **source demo repo** on `main` at `docs/architecture.png` (or the path set in `architecture`). If that file is unavailable, the demo page falls back to `public/architecture/<slug>.png` or `<slug>.svg`. This package ships `skills/showcase-architecture` to help draft them.

Set `NEXT_PUBLIC_GITHUB_REPO` (default `focusOtter/demo-playground`) so Submit links hit the right issue tracker.

## Analytics

[@vercel/analytics](https://vercel.com/docs/analytics) is on every page. Outbound Repo / Resource / Install clicks fire named events.
