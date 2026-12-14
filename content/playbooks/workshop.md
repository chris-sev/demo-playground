---
title: Workshop
oneLiner: A hands-on lab where developers build something real with Auth0 and leave with it running, in person or online.
size: M
headcount: 20-40 people in person; no hard cap online
length: 75 minutes (half day for dev{camp})
cadence: Every 2-3 weeks as a city series, or monthly online
leadTime: 6 weeks for a new lab, 2 weeks to rerun a Toolbox lab
goal: Developers leave with a working Auth0 integration they built themselves.
audience: Developers at startups, enterprises and on their own
topics:
  - events
  - ai-agents
  - token-vault
seeAlso:
  - dev-night
  - webinar
  - anna-dog-grooming-workshop
  - anna-dog-grooming-mcp
draft: false
---

## Why run it

Attendees leave with something working that they built themselves, which is why a workshop is worth more of their time than a talk. If attendees won't be typing code, run it as a talk instead.

| Format | Attendee activity | Length | Best for |
|---|---|---|---|
| Talk | Listening | 20-45 min | Concepts, thought leadership |
| Demo | Watching | 5-15 min | "Art of the possible" |
| Workshop | Building | 60-90 min (half day for dev{camp}) | Skill transfer, signups, integrations |

**A workshop stands on its own,** with its own goal, registration and report. You can run it alongside a conference or a [Camp AI](/playbooks/camp-ai), but plan and report it as its own event.

A good workshop produces Auth0 signups and completed integrations. For a startup audience it also produces applications to Auth0 for Startups.

### When not to run it

- There is no build, and attendees would watch for 60 minutes.
- The lab has not had a timed dry run, and the date can't move.
- Fewer than two people can staff it (a presenter plus one TA, minimum).
- The audience can't install anything (locked-down corporate laptops) and there is no browser-based lab.
- It exists only to fill a slot in someone else's campaign.

## Format and run of show

### Standard lab: 75 minutes

Bring your own use case, with office hours after.

| Time | Block | What happens |
|---|---|---|
| 0:00 | Intro | Who we are, what you'll have running by the end, one architecture slide. 5 minutes, no more |
| 0:05 | Setup and first win | Clone the starter, run the verify command, see a login page load. Everyone gets a win inside 15 minutes |
| 0:15 | Guided build, part 1 | Core steps together: show it, they do it, hands up when it works |
| 0:35 | Checkpoint | Catch-up branch for anyone behind. TAs sweep the room |
| 0:40 | Guided build, part 2 | The capability the lab is about (Token Vault, FGA, async authorization, MCP) |
| 0:55 | Your use case | Attendees apply it to what they are building. TAs and presenter circulate |
| 1:10 | Wrap | Recap, links, signup link, office hours slot, next lab in the series |
| 1:15 | Office hours | Stay 30 minutes for questions. Book follow-ups with the people building real things |

### Running the room

**Start with a win.** Within 15 minutes everyone sees something work: a login page, an API returning data, "success" in the terminal.

**Show, then do, then verify.** Show each step live (2-3 minutes), let them do it with the guide open, then check: "Hands up if you see the login page." Never move on while half the room is stuck.

**Checkpoints after every section.** "If you're behind, run `git checkout step-2` and you're caught up." One missed step then can't break everything after it.

**Nobody stays stuck more than 3 minutes.** TAs circulate and look at screens, and they walk up to anyone who looks stuck without waiting for a hand.

| Symptom | Problem | Fix |
|---|---|---|
| Eyes glazing over | Too much talking | Cut the explanation, go to the next build step |
| Lots of hands up | Too fast, a step was skipped | Pause, redo the step, send TAs |
| Side conversations | Bored or lost | "Are we good? Anyone need a minute?" |
| People leaving | Wrong content for the room | Note it for the debrief |

**Mixed skill levels.** Give fast people stretch goals at the end of each section and ask them to help a neighbor. Slower people get checkpoint branches and a guide good enough to follow alone.

**Give choices.** "Add social login or passwordless, pick one." People who choose stay engaged.

### Variant: online lab

The same lab, run on Zoom or a livestream platform.

- 90 minutes maximum. Check in every 10-15 minutes.
- Cameras on where the platform allows. Remote workshops without cameras have felt dead.
- One moderator owns chat and posts each step's commands as you go.
- Breakout rooms for TAs, so one stuck person doesn't hold up the group.
- Send setup instructions 3 days out, so nobody spends the first 30 minutes installing.
- Test screen share, audio and font size the day before.
- Record it. The replay reaches people who couldn't attend live.

The Auth0 for Startups team runs a monthly online B2B SaaS workshop for startups, 23 sessions in 2025-26. Use it as the model for a startup audience. For a talk-style session with no build, use the [webinar playbook](/playbooks/webinar).

### Variant: dev{camp} (half day)

dev{camp} is a larger workshop day, bordering on a mini conference, co-hosted with a partner. So far that partner has been AWS, including Virtual DevCamp and AWS Immersion Days.

Compared with the standard lab, it runs a half day (about 4 hours) in a larger room sized to the TA table, and mixes short talks with one or two labs and a food break.

| Time | Block |
|---|---|
| 0:00 | Doors, check-in, coffee. Attendees run the verify command while they wait |
| 0:20 | Welcome from Auth0 and the partner (10 minutes total) |
| 0:30 | Short talk: the problem the lab solves (15 minutes) |
| 0:45 | Lab 1, guided build |
| 1:45 | Break and food. TAs fix stragglers |
| 2:15 | Lab 2 or the partner's lab |
| 3:15 | Solo challenge: build on your own use case |
| 3:45 | Show and tell, wrap, next event |
| 4:00 | Close |

Lessons from past online dev{camp}s:

- Getting people started was clunky. Ship a verify command and a browser-based fallback.
- A 30-minute intro did not land with a Tech Week audience. Get hands on right away.
- Make any presentation segment interactive, for example a live quiz while you present.
- The lab sounded hard. Describe it by what people will build, and say how long it takes.

Before you agree to a partner dev{camp}, settle in writing who pays for what, who owns registration, and whether the attendee list is shared with Auth0.

### Variant: conference workshop slot (2-3 hours)

Add a second guided build, a 10-minute break and a 20-30 minute solo challenge to the standard lab. Conference WiFi is the main risk (see the day-of checklist).

## What it costs

| Line | Notes |
|---|---|
| Venue | An Okta office or a partner's room is the default. Book a paid venue only if neither exists |
| Food and drink | Pizza and drinks for an evening lab. None for online |
| Swag | Stickers, and shirts for show and tell |
| Platform | Zoom or an existing livestream setup |
| Travel | Local hosts run it. Stack it onto a trip that is already happening |

For dev{camp}, the partner co-host splits venue and food. Agree the split before booking.

Agree the plan and any spend with your DevRel contact before you commit.

## Timeline

For a new lab. To rerun a Toolbox lab, start at T-2 weeks.

| When | Task | Owner |
|---|---|---|
| T-6 weeks | Pick the topic and the one outcome: "By the end, you'll have X running" | Lab lead |
| T-6 weeks | Agree the plan and spend with your DevRel contact | Event lead |
| T-6 weeks | Book the room, or the partner co-host for dev{camp} | Logistics |
| T-5 weeks | Starter repo and outline of the guide | Lab lead |
| T-4 weeks | Solution repo, checkpoint branches, full written guide | Lab lead |
| T-4 weeks | Timed solo run-through | Lab lead |
| T-4 weeks | Registration page live, with a cap and a tagged signup link from your DevRel contact | Event lead |
| T-3 weeks | Promotion starts | Event lead, partner |
| T-2 weeks | Dry run with 1-2 helpers; fix every step that confused them | Lab lead, TAs |
| T-2 weeks | Recruit TAs; write the verify command | Lab lead |
| T-1 week | "Know before you go" email: prerequisites, setup, verify command | Event lead |
| T-1 week | Confirm A/V, WiFi, power strips, food | Logistics |
| T-1 week | Final test of repos, credentials and tenants | Lab lead |
| T-1 day | Fresh clone on a clean machine. Does it work? | Lab lead |
| T-1 day | Brief TAs on the flow, zones and the five most common issues | Lab lead |
| T-1 day | Reminder email with the repo link | Event lead |

## Roles

| Role | Before | On the day |
|---|---|---|
| Event lead | Plan, registration, report | Check-in, timekeeping, owns follow-up |
| Lab lead or presenter | Repos, guide, dry run, TA briefing | Runs the build from the front |
| TAs | Do the dry run | Circulate by zone, unblock, never sit at the back |
| Logistics | Room, food, A/V, WiFi | Setup and teardown |
| Moderator (online) | Prepare chat snippets | Owns chat, posts commands, runs breakouts |
| Photos and social | Promo posts | Photos, recap post within 24 hours |
| Partner contact (dev{camp}) | Co-promotion, venue, list sharing | Welcome, their lab segment |

| Attendees | TAs |
|---|---|
| 10-20 | 2 |
| 20-40 | 3-4 |
| 40-80 | 5-7 |
| 80+ | 8+ |

## Content and demos

Good lab topics: user authorization, Token Vault, Fine-Grained Authorization, async authorization, Auth0 for MCP, and separate agent identities.

Start from a lab that has already run, and ask your DevRel contact for the slides that go with it:

| Lab | Covers | Link |
|---|---|---|
| Anna's Dog Grooming workshop, by Michael Liendo | Universal Login and Token Vault with Google Calendar | [/demos/anna-dog-grooming-workshop](/demos/anna-dog-grooming-workshop), [repo](https://github.com/mtliendo/anna-dog-grooming-workshop) |
| Anna's Dog Grooming MCP | A secure MCP server on the same app | [/demos/anna-dog-grooming-mcp](/demos/anna-dog-grooming-mcp) |
| MCP workshop, by Sam Bellen | MCP auth, now with a cross-app access step | [repo](https://github.com/auth0-samples/mcp-workshop) |
| dev{camp} AI agents lab | The lab used at dev{camp} | [repo](https://github.com/udplabs/a4aa-devcamp/tree/main) |
| Google Token Vault demo | Token Vault with Google APIs | [/demos/google-token-vault](/demos/google-token-vault) |

Every lab needs:

- [ ] **One outcome**, written as "By the end, you'll have X running on your machine."
- [ ] **Written guide** that works without the presenter: a README or doc, not slides.
- [ ] **Starter repo** with the boilerplate done. Nobody spends 30 minutes on config.
- [ ] **Solution repo** on its own branch or folder.
- [ ] **Checkpoint branches**, one per section.
- [ ] **Prerequisites** with exact versions (Node, Python, Docker).
- [ ] **Tenant plan:** free-tier signup steps through the tagged link, or pre-provisioned tenants.
- [ ] **API keys** pre-generated for anything that needs a third-party signup.
- [ ] **Verify command** (for example `npm run verify`) that checks versions, env vars and connectivity.
- [ ] **Bring-your-own-use-case prompt** for the last 15 minutes.
- [ ] **Minimal slides:** what we're building, one architecture diagram, "you are here" markers, recap with links.

The presenter should have run the lab end to end, timed, in the last 30 days, and be able to debug the five most common issues without the guide. Not everyone enjoys live coding, so pick a presenter who does.

## Promotion

| When | Channel |
|---|---|
| T-4 weeks | Registration page (Luma for in person; the webinar platform for online) |
| T-3 weeks | Social posts, local meetup groups, community Slacks and Discords |
| T-3 weeks | Partner newsletter and channels (dev{camp}) |
| T-2 weeks | Auth0 for Startups email (startup workshops); local Auth0 team invites (enterprise workshops) |
| T-1 week | Reminder post, "know before you go" email |
| T-1 day | Reminder with the repo link |

- **Cap:** in person, register to 2x the seats, because free events see 40-50% of registrants show up. Online: no cap.
- **Series:** announce the next lab at the end of every lab, and invite last session's attendees first.
- **Startup or enterprise audience:** registration captures work email and company.

## Day-of checklist

Setup, and what to bring:

- [ ] Clone the starter repo on venue WiFi and time it. Over 2 minutes means trouble
- [ ] Slides loaded, every tab open, font size large
- [ ] A/V tested: projector, mic, screen share
- [ ] TAs briefed and assigned zones
- [ ] Power strips at every table
- [ ] Signup link and repo link on a QR code, on screen and printed
- [ ] Check-in list running, so you can count who was actually in the room
- [ ] Personal hotspot for the presenter
- [ ] 5-10 USB drives with the starter repo and dependencies
- [ ] Printed common-issues sheet for TAs
- [ ] Water, markers, stickers

Brief TAs on the common issues: wrong Node or Python version, missing environment variables, tenant misconfiguration (wrong callback URLs, missing API audience), CORS errors, and OS-specific path differences.

| Problem | Do this |
|---|---|
| WiFi dies | USB drives, presenter hotspot, pair people on working machines |
| Half the room is stuck | Stop. Redo the step on screen. Point everyone at the checkpoint branch |
| A third-party API is down | Switch to the pre-recorded demo for that step and keep going on checkpoint branches |
| Presenter's machine fails | A TA takes over from the solution repo on their laptop |
| Turnout under half | Run it as a roundtable: everyone builds on their own use case with you at the table |

## Follow-up

Within 24 hours:

- [ ] Email attendees: solution repo, guide, recording (online), signup link, office hours slot, next lab date
- [ ] Recap post with 2-3 photos; tag partners and TAs
- [ ] Thank TAs and the partner publicly
- [ ] Startup audience: share the Auth0 for Startups application link again

Within 1 week:

- [ ] Send the five-question survey below
- [ ] Book follow-ups with anyone building something real
- [ ] Fix the guide wherever someone got stuck; tag the repo with the event name and date

Survey:

1. How would you rate the workshop? (1-5)
2. Did you finish the build? (Yes / Partly / No)
3. What was most useful?
4. What would you change?
5. Would you come to the next one? (Yes / No / Maybe)

Hold a 15-minute debrief the same day. Ask where people got stuck and for how long, whether everyone got the first win inside 15 minutes, how many finished and how many brought their own use case, and what goes into the guide or the starter repo before the next run.

## What to report back

Send an event report to your DevRel contact within 2 weeks. DevRel records the results.

- [ ] **People in the room:** everyone who built along. Online, unique live attendees. Never registrations or venue totals
- [ ] **Registrations**
- [ ] **Signups** through the lab's tagged link
- [ ] **Labs completed:** "Yes" on survey question 2, or the final checkpoint working
- [ ] **Repeat attendees** (series): people who came to an earlier lab
- [ ] **Replay views** (online), reported apart from live attendees
- [ ] **Photos**
- [ ] **Top feedback** from the survey and debrief

## Past events

- **Build Secure AI Agents with Auth0 and Workers** (2025-08-05). A workshop that reached about 500 developers, the largest recorded.
- **Anna's Dog Grooming workshop**, run by Michael Liendo for an MLH audience online. The same lab is in the Toolbox at [/demos/anna-dog-grooming-workshop](/demos/anna-dog-grooming-workshop).
- **B2B SaaS Workshop for Startups**, a monthly online series from the Auth0 for Startups team (23 sessions in 2025-26).
- **Virtual DevCamp Fundamentals 1.0** (2026-05-14). An online dev{camp}. The lessons above about clunky setup and a long intro came from dev{camp} runs.
