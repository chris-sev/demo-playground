---
title: Webinar and livestream
oneLiner: An online session that reaches developers at scale for little cost, as your own webinar, a guest spot on someone else's stream, or a recurring series.
size: Other
headcount: About 70-200 live viewers per session
length: 45 minutes
cadence: Weekly to monthly for a series; as booked for guest spots
leadTime: 4 weeks for your own webinar, 1-2 weeks for a guest spot
goal: Reach developers who can't come to an in-person event, live and on replay.
audience: Developers and students online
topics:
  - events
seeAlso:
  - workshop
  - dev-night
  - anna-dog-grooming-workshop
draft: false
---

## Why run it

One advocate and a laptop can reach hundreds of developers live and more on replay, and a webinar or guest spot costs close to nothing. That reach only counts once someone records it, so the "What to report back" section matters more here than anywhere else in this playbook.

What a good session produces:

- **Live viewers**, counted from the platform.
- **Signups**, as new Auth0 accounts from a tagged link shown on screen.
- **Replay views** at 7 and 30 days.

### Formats

| Format | What it is | Examples |
|---|---|---|
| Your webinar | You host and own registration and the list | Code::Identity webinars (2024), Webinar with AWS |
| Guest livestream | You appear on someone else's stream, and they own the audience | Vibe Check, MCP Live with Sam Bellen |
| Online series | Same slot every week or month, same host | A weekly or monthly show with rotating guests |
| Partner webinar | Co-hosted with a partner, with shared registration | Qiita webinar with Twilio |

If attendees are meant to build along, use the online lab variant in the [workshop playbook](/playbooks/workshop).

### When not to run it

- There is no list and no host audience. A webinar with nobody promoting it reaches nobody.
- The guest host won't share live and replay numbers afterward.
- It's a sales pitch. Developers leave.
- Nobody owns the reporting. If reach isn't recorded, nobody can tell the session happened.

## Format and run of show

### Your webinar: 45 minutes

| Time | Block | What happens |
|---|---|---|
| -0:15 | Green room | Speakers and moderator test audio, video, screen share |
| 0:00 | Open | Host intro, one line on Auth0, the signup link on screen and in chat |
| 0:03 | Hook | The problem, shown live in under 2 minutes |
| 0:05 | Main content | Live demo or talk, with a poll or question every 10 minutes |
| 0:30 | Q&A | Moderator reads questions from chat |
| 0:42 | Close | Signup link again, repo link, next session date |
| 0:45 | End | Keep the recording running to the end |

### Guest livestream

The host runs the show. Your job:

- Send the host a one-paragraph brief, the demo plan and your signup link a week before.
- Ask in writing for live viewers, peak concurrent viewers and replay views at 7 and 30 days.
- Show the tagged signup link on screen, and ask the host to put it in the description.

### Online series

- Same day, time and link every session. Repetition builds the audience.
- One host, rotating guests.
- Keep a running sheet per series: date, topic, live viewers, replay views, signups.

## What it costs

| Line | Notes |
|---|---|
| Platform | An existing Zoom or streaming setup |
| Guest speaker gift | Optional |
| Paid promotion | Only for a partner webinar with a target list |

Agree the plan and any spend with your DevRel contact before you commit.

## Timeline

| When | Task | Owner |
|---|---|---|
| T-4 weeks | Topic, speaker, date. Agree the plan with your DevRel contact | Event lead |
| T-4 weeks | Registration page that captures name, work email, company | Event lead |
| T-4 weeks | Tagged signup link for this session, from your DevRel contact | Event lead |
| T-3 weeks | Promotion starts | Event lead, speaker |
| T-2 weeks | Demo built, and recorded as a backup | Speaker |
| T-1 week | Dry run on the real platform: audio, screen share, font size | Speaker, moderator |
| T-1 week | Guest spot: brief and links to the host; reporting ask in writing | Speaker |
| T-1 day | Reminder email and social post | Event lead |
| T-1 day | Slides, demo and chat snippets ready | Speaker, moderator |

For a guest spot booked late, do the T-1 week rows only.

## Roles

| Role | Does |
|---|---|
| Event lead | Plan, registration, numbers, report |
| Speaker | Content, demo, dry run |
| Moderator | Chat, links, questions, polls. Never the speaker |
| Producer (your webinars) | Platform, recording, cutting the replay |
| Social | Promotion and the recap clip |

## Content and demos

- **One problem, one demo.** Show the problem in the first 5 minutes.
- **Use a Toolbox demo or lab:** [Anna's Dog Grooming workshop](/demos/anna-dog-grooming-workshop) ([repo](https://github.com/mtliendo/anna-dog-grooming-workshop)), the [MCP workshop](https://github.com/auth0-samples/mcp-workshop), [Google Token Vault](/demos/google-token-vault) or [CIBA email](/demos/ciba-email).
- **Pre-record the risky part** of the demo, and switch to it if the live one breaks.
- **Speaker requirements:** a dry run on the real platform, a backup recording, and the signup link in the slides.
- **Past webinar content:** ask your DevRel contact for the Code::Identity webinars to reuse.

## Promotion

| When | Channel |
|---|---|
| T-3 weeks | Registration page, speaker and Auth0 social |
| T-2 weeks | Community Slacks and Discords, partner channels |
| T-1 week | Reminder post; email to past attendees of the series |
| T-1 day | Reminder email |
| Day of | "Live now" post with the link |

- **Show rate:** plan for 20-50% of registrants to watch live. The Code::Identity webinars ran 20-51% (2024).
- **No cap.**
- **Partner webinars:** agree in writing that both sides get the registration list.

## Day-of checklist

- [ ] Green room 15 minutes early
- [ ] Recording on, and confirmed
- [ ] Signup link and repo link pinned in chat
- [ ] Notifications off, other apps closed, large font
- [ ] Backup demo recording open
- [ ] Moderator has the question list and the poll

| Problem | Do this |
|---|---|
| Speaker audio fails | Moderator fills, speaker rejoins by phone |
| Live demo breaks | Switch to the backup recording and keep talking over it |
| Platform crashes | Post a new link in chat and social; restart the recording |
| Very few live viewers | Run it fully anyway. The replay is the product |

## Follow-up

Within 24 hours:

- [ ] Write down live viewers and peak concurrent from the platform before the data expires
- [ ] Email registrants: replay, signup link, repo, next session
- [ ] Clip a 30-60 second highlight for social
- [ ] Thank the host or guest

Within 1 week:

- [ ] Replay views at 7 days
- [ ] Signups from the tagged link

Within 2 weeks:

- [ ] Event report sent (see below)
- [ ] Replay views at 30 days added to the report

Hold a 15-minute debrief the same day. For a series, one short report per month covering every session is enough, as long as each session has its own numbers.

## What to report back

Send an event report to your DevRel contact within 2 weeks. DevRel records the results.

- [ ] **People in the room:** unique live viewers from the platform. For a guest spot, the host's number. Never registrations
- [ ] **Registrations,** for the show rate
- [ ] **Signups** through the session's tagged link
- [ ] **Replay views** at 7 and 30 days, reported apart from live viewers
- [ ] **Peak concurrent viewers**
- [ ] **Screenshots or photos** of the session
- [ ] **Top feedback** from chat, polls and Q&A

For a guest spot where the host hasn't sent numbers, write "pending" in the report and ask again at 7 days.

## Past events

- **Code::Identity webinars** (2024). A series of Auth0-hosted webinars, including "So you need to build a login box?" and quarterly release roundups. Each drew about 70-200 live viewers, with 20-51% of registrants showing up.
- **Webinar with AWS** (2025-26). A partner webinar with about 100 people reached.
- **Qiita webinar with Twilio** (2025-26). A partner webinar with about 70 people reached.
- **Vibe Check: "Agents don't need your password. They need your permission."** (2026-08-12). A guest livestream.
- **MCP Live** (2026-09-09). A guest livestream with Sam Bellen on MCP.
- **MLH Global Hack Week** (Nov 2026). A livestreamed workshop run by Michael Liendo. Use the [workshop playbook](/playbooks/workshop) when the audience builds along.
