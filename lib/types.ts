import type { Topic } from "./topics";

export type Screenshot = {
  src: string;
  label: string;
};

export type Author = {
  name: string;
  github: string;
};

export type RelatedRepo = {
  label: string;
  url: string;
};

export type DemoResource = {
  title: string;
  url: string;
};

export type Demo = {
  kind: "demo";
  slug: string;
  title: string;
  oneLiner: string;
  topics: Topic[];
  author: Author;
  repo: string;
  video?: string;
  resources: DemoResource[];
  timeToStandUp?: string;
  auth0Requirements: string[];
  otherRequirements: string[];
  talkTrack: string[];
  seenAt: string[];
  relatedRepos: RelatedRepo[];
  seeAlso: string[];
  architecture: string;
  screenshots: Screenshot[];
  stack: string[];
  experience: string;
  setup: string;
};

export type SkillStory = {
  title: string;
  body: string;
};

export type SkillInstall = {
  cursor: string;
  claude: string;
  chatgpt: string;
  any: string;
};

export type Skill = {
  kind: "skill";
  slug: string;
  title: string;
  oneLiner: string;
  topics: Topic[];
  author: Author;
  repo: string;
  install: SkillInstall;
  stories: SkillStory[];
  whenToUse: string[];
  synopsis: string;
};

export type Presentation = {
  sample: boolean;
  kind: "presentation";
  slug: string;
  title: string;
  oneLiner: string;
  topics: Topic[];
  author: Author;
  draft?: boolean;
  thumbnail?: string;
  timeToComplete: string;
  seenAt: string[];
  seeAlso: string[];
  slidesUrl: string;
  talkTrack: string;
};

export type PlaybookSize = "S" | "M" | "L" | "XL" | "Other";

export type Playbook = {
  kind: "playbook";
  slug: string;
  title: string;
  oneLiner: string;
  topics: Topic[];
  draft?: boolean;
  size: PlaybookSize;
  headcount: string;
  length: string;
  cadence: string;
  leadTime: string;
  goal: string;
  audience: string;
  seeAlso: string[];
  body: string;
};

export type CatalogItem = {
  keywords?: string[];
  sample?: boolean;
  kind: "demo" | "skill" | "presentation" | "playbook";
  slug: string;
  title: string;
  oneLiner: string;
  topics: Topic[];
  href: string;
  timeToStandUp?: string;
  thumbnail?: string;
};
