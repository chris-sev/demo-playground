export const formats: [string, string, string, string][] = [
  ["dev-night", "20–80 people", "2 hours", "4 weeks"],
  ["workshop", "20–40 in person", "75 minutes", "2–6 weeks"],
  ["hackathon", "50–150 people", "Half or full day", "6–8 weeks"],
  ["camp-ai", "Around 300 people", "3½ hours", "8 weeks"],
  ["third-party-conference", "2–6 hosts", "Varies", "16 weeks"],
  ["startup-dinner", "15–30 guests", "3 hours", "6 weeks"],
  ["webinar", "70–200 viewers", "45 minutes", "4 weeks"],
];
export const programs: Record<string, string[][]> = {
  "dev-night": [
    [
      "Demo night",
      "Three short demos",
      "5:30 pm · Check the screen, mic and Wi-Fi.\n6:00 pm · Welcome everyone over pizza.\n6:15 pm · Run three five-minute demos.\n6:30 pm · Open the floor for agent auth office hours.\n7:45 pm · Announce the next meetup and take a group photo.\n8:00 pm · Close.",
    ],
    [
      "Talk night",
      "Two speakers",
      "Start the first talk at 6:30 and the second at 7:15. Give each speaker 20 minutes and reserve 10 minutes for questions.",
    ],
    [
      "Panel night",
      "Local speakers",
      "Invite three local builders to share how they handle identity in their apps. Take questions from the room during the hour, then introduce the next meetup.",
    ],
    [
      "Hack night",
      "Hands-on",
      "Open with a working demo at 6:15. Pair up builders, keep a help desk open and give teams until 8:30 to build their own version.",
    ],
  ],
  hackathon: [
    [
      "Evening hackathon",
      "4½ hours",
      "Check in at 5:00. Introduce the challenge and judging criteria at 5:45. Build from 6:00 to 7:45, then serve pizza while judges review. Start finalist demos at 8:30 and award prizes at 9:00.",
    ],
    [
      "Built Different",
      "Full day",
      "Select up to 50 builders for an Okta office. Outline the challenge, pair teams with mentors and schedule a lunch break. Collect working projects before the final demos and awards.",
    ],
    [
      "Virtual challenge",
      "Online",
      "Publish the prompt and prize criteria with the partner. Staff an online help desk across time zones. Collect project links and ask finalists to show the working integration.",
    ],
  ],
  "camp-ai": [
    [
      "Mini Camp AI",
      "Small venue",
      "Invite a few founders to demo personal agents. Open with a panel on delegated access, give each team a short demo slot and leave time for introductions.",
    ],
    [
      "Tech week meetup",
      "Citywide",
      "List the event on the city calendar with the tech week organizers. Bring local builders together for a panel, quick startup demos and networking.",
    ],
    [
      "Conference edition",
      "Enterprise audience",
      "Choose enterprise IT demos, brief founders on the audience and reserve an overflow room. Follow the panel with live B2B demos and questions.",
    ],
  ],
  "third-party-conference": [
    [
      "Conference talk",
      "Stage",
      "Pick one developer problem. Show a working app, explain the identity decision behind it and share the repository. Invite the audience to the booth for a longer walkthrough.",
    ],
    [
      "Demo booth",
      "Expo floor",
      "Set up a short, repeatable demo. Take turns greeting visitors and running the station. Ask how they handle access today and agree on a follow-up before they leave.",
    ],
  ],
  "startup-dinner": [
    [
      "CTO and founder dinner",
      "15–30 guests",
      "Build the guest list with Auth0 for Startups. Give a short welcome, introduce the founders and ask each table about a specific challenge. Assign an owner to each follow-up.",
    ],
    [
      "VC reverse pitch",
      "About 200 guests",
      "Work with a partner who can host the pitch program. Give investors the stage to pitch to founders. Introduce Auth0 for Startups and leave time for individual conversations.",
    ],
  ],
  webinar: [
    [
      "Hosted webinar",
      "45 minutes",
      "Open with a problem from the audience. Show a working example, explain the code, take questions and share the recording and repository.",
    ],
    [
      "Guest livestream",
      "Partner channel",
      "Agree on a topic and timing with the host. Rehearse screen sharing, walk through a live demo and send the host the links for chat.",
    ],
    [
      "Online series",
      "Weekly or monthly",
      "Pick a recurring slot and a regular host. Bring in a new guest each time, discuss their project and take live questions. Announce the next guest before signing off.",
    ],
  ],
};
export const formatInfo = (slug: string) => formats.find((f) => f[0] === slug);
export function formatTitle(slug: string, title: string) {
  return slug === "third-party-conference" ? "Conference" : slug === "webinar" ? "Webinar" : title;
}
