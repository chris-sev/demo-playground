# Roadshow handoff

Use Node.js 26 and pnpm 11.24.0. Open the folder containing `package.json` and run

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:3000](http://localhost:3000). The app runs with the example talks and cities without any credentials.

## Prepare an event

1. Open Resources and search for `meetup`, `AI talk` or `token vault workshop`. Search looks at titles, categories, topics, summaries and keywords. Search terms and filters appear in the URL, so keep private information out of searches.
2. Save a playbook, talk and demo using the bookmark beside each title. The Saved button appears after the first bookmark. In Saved, filter the list and copy the visible titles and links together. Links use the current site address. Localhost links only work on a machine running its own copy at that address.
3. Use the playbook checklist on the day. Choose Reset checklist at the top of the article before running the event again. Checkmarks and bookmarks stay in the current browser on the current site address. They do not transfer with the source files.

## Plan with JessicAI

Try “meetup denver 50 people” on the homepage. The question transfers to `/jessicai` in the same tab. Ask about venues or funding, or type “in six weeks” to build a timeline. Send another date to shift deadlines. Use **Edit details** to change the format, city or attendance. Each reply includes its resource links, and earlier replies remain in the conversation. Check tasks as you go and download the Markdown plan before closing the tab. Start over clears the browser conversation and plan. It does not delete server records.

The planner builds deadlines from the published playbooks’ Timeline tables. For broad windows it uses suggested dates. “Week of” uses five days before the event and “After” uses two weeks later. Initial conference tasks precede the 16-week mark by one day. Extra accessibility and preparation steps draw on [W3C guidance](https://www.w3.org/WAI/teach-advocate/accessible-presentations/) and [The Carpentries’ host checklist](https://docs.carpentries.org/topic_folders/hosts_instructors/hosts_instructors_checklist.html). The timing of these additions is a planning suggestion. Confirm costs, approval paths and availability with DevRel.

**Playbook mode** works without credentials. It uses pattern matching and catalog links. It also takes over when Eve is unavailable or the turn allowance is exhausted. Check the label on each answer to confirm which path responded.

**Eve mode** uses the [Vercel Eve SDK](https://github.com/vercel/eve/blob/main/docs/README.md), a signed conversation, a read-only Toolbox lookup tool, a planning skill and structured output. Build scripts regenerate the agent index from published content and sample entries where applicable. Directory URLs and slide URL fields stay out of the index. Treat all Markdown bodies as model input.

The planner supplies matching pages on the first request and reuses them across follow-ups. Eve can look up other material with the Toolbox tool. The UI shows matching sources immediately and renders the validated answer when it arrives. Agendas, budgets, steps, drafts and installation commands have dedicated copyable layouts. Copyable command cards require an exact line from a cited skill’s installation instructions.

1. Set a random `JESSICAI_SECRET` of at least 32 characters on the server. Generate one with `openssl rand -hex 32`. Never commit keys or include them in archives.
2. On Vercel, `pnpm build` embeds Eve at `/eve/v1`. Set `JESSICAI_URL` to the trusted HTTPS production origin without a path. The default model is `openai/gpt-6-luna` with reasoning disabled via AI Gateway with project OIDC. To change it, set `JESSICAI_MODEL` to a provider/model ID and `JESSICAI_CONTEXT_TOKENS` to its context window size (default 1050000). Connect a private Vercel Blob store for the daily counter or configure Redis as below. Redis takes precedence. Without either store the hosted app falls back to Playbook mode. The cap is 200 requests per UTC day across the site, adjustable via `JESSICAI_DAILY_TURNS`. Blob stores only daily counts and does not provide the Redis analytics report.
3. For local AI chat, export the same local secret in both terminals. Run `pnpm agent` with `AI_GATEWAY_API_KEY` or a valid project OIDC token. Set `JESSICAI_URL=http://127.0.0.1:4332` for `pnpm dev`. A loopback preview with no Redis skips the cap. The build regenerates the index from the public playbooks, event agendas, demos, workshop guides, skills, presentations and city roles. Restart the agent after changing content.
4. Verify that the answer says **JessicAI · Eve**, uses the right playbook, and preserves the event when you ask a follow-up. Confirm a new tab cannot access another visitor’s session. Never enter private attendee details. Eve and the model provider process the chat separately from usage reporting.

## Measure use

For local QA, start Next.js with `TOOLBOX_LOCAL_STATS=1 pnpm dev --hostname 127.0.0.1` and open [the local report](http://127.0.0.1:3000/stats). Only enable this shortcut on a machine bound to loopback. Local events go to ignored daily files under `.toolbox/` when Redis is absent. Keep test data separate from production.

In production, configure `UPSTASH_REDIS_REST_URL` (HTTPS), `UPSTASH_REDIS_REST_TOKEN` and a separate random `TOOLBOX_STATS_TOKEN` of at least 32 characters on Next.js. Open `/stats` and enter the stats token. Never use the Redis credential as a dashboard key. Use separate stores for development and production. Restrict public traffic and rate-limit the usage and planner endpoints at the hosting layer before launch. Same-origin checks alone cannot prevent fabricated requests.

- The report shows 7, 30 or 90 UTC days and excludes sample resource rows. Daily Redis buckets expire after 91 days. Local log files remain until removed.
- **Worked well**, **Partly** and **Got stuck** are voluntary use reports. The percentage divides positive reports by all reactions. The browser remembers one reaction per resource. These counts can include repeat visitors across devices.
- Download clicks, setup copies, outbound clicks, bookmarks, planner actions, checklist activity and rehearsals measure intent or preparation. They cannot verify that a demo ran or an event happened.
- The collector accepts a catalog path and an allowed action. It omits chat text, search strings, outbound URLs and user identifiers. Infrastructure logs and Vercel Analytics are separate. Review their retention and access settings before launch.
- Check a reaction on a test resource and verify the matching count increments once. A failed write should offer a retry. Confirm that a request without a dashboard token returns HTTP 401 outside the local preview.

## Add a presentation

1. Copy [example-placeholder.md](../content/presentations/example-placeholder.md) to `content/presentations/your-talk.md`. The filename becomes `/presentations/your-talk`. Use a unique lowercase slug with hyphens.
2. Replace the title, summary, topics, author, duration, references and notes. Each `##` heading starts a new section in rehearsal mode. Use demo slugs in `seeAlso`. A thumbnail at `public/shots/presentations/your-talk.webp` is optional.
3. Set `slidesUrl` to the ordinary Google Slides edit link, for example `https://docs.google.com/presentation/d/DECK_ID/edit` with the actual ID. Restrict access to the organization in Drive. Check the link from both a signed-out browser and a staff account. The app cannot check the sharing policy.
4. Keep `draft: true` while reviewing in development or a Vercel preview. Remove it to publish. Leave out `sample`. The first published deck hides both sample outlines. The original draft template stays hidden.

## Add a city

In [cities.json](../content/people/cities.json), replace or append an object in the array. Give each city a unique slug. Set `sample` to `false` for a real entry. The first real entry hides all remaining sample cities.

```json
{
  "slug": "your-city",
  "city": "Your City",
  "host": "Local host",
  "speaker": "Developer advocate",
  "partner": "Community venue",
  "sample": false
}
```

Add optional `directoryUrl` and `partnersUrl` properties with approved HTTPS links to the city’s staff and partner directories. Omitted links stay hidden. The destination handles access. The app does not import a roster or send invitations. Test city search, each link and **Copy invitation** on the city page.

**Treat all repository content and URLs as public**, including drafts, preview content and speaker notes. Keep personal contact information, credentials, signed links and restricted notes out of these files. If a directory address itself is private, omit the link.

## Where changes go

- The home page and `/playbooks` use `content/playbooks/*.md`. Edit `lib/formats.ts` for agenda options and short grid labels. Each format opens a list at `/formats/<slug>` and links to the full playbook.
- [README](../README.md) covers demos, screenshots and skills. Resource search and Saved use the same entries. Set `NEXT_PUBLIC_GITHUB_REPO` before building to point Submit at a different issue tracker.
- `/learn` is the V2 announcement. There are no training lessons in this release.
- The UI lives in `app/` and `components/roadshow/`. Assets in `public/roadshow/` include the pre-rendered case sequence, stills, touch animations and compressed models. The Three.js renderer loads on demand. The app runs without the design prototype.

## Verify before release

Stop the dev server, then run

```sh
pnpm lint
pnpm test
pnpm build
pnpm exec tsc --noEmit
pnpm start
```

Check `/resources`, `/presentations` and `/people` for the correct entries. Open the new detail pages and confirm that only approved information is visible. Rebuild after content changes.

## Rebuild the suitcase

The hero uses two reversible WebP frame sheets for the lid and a third with separate layers for the playbook, demo deck and speaker badge. The layers can move at the same time. Desktop and mobile load different lid resolutions. With reduced motion enabled the static open and closed posters remain interactive.

From the repository root, use Blender's bpy 4.5 Python environment and ImageMagick 7. These commands regenerate the sheets from the original 1200 × 920 renders.

```sh
frames=$(mktemp -d)
FIRST=1 LAST=45 WIDTH=1200 SAMPLES=18 OUT="$frames/tour" python design-lab/roadshow.py
LAYER=case FIRST=45 LAST=45 WIDTH=1200 SAMPLES=18 OUT="$frames/case" python design-lab/roadshow.py
for item in playbooks demos people; do
  LAYER="$item" LIFT="$item" FIRST=45 LAST=56 WIDTH=1200 SAMPLES=18 OUT="$frames/$item" python design-lab/roadshow.py
done
bash design-lab/pack-case.sh "$frames/tour" "$frames"
```
