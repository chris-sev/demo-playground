import Link from "next/link";
import { issueTemplateUrl } from "@/lib/site";
import { ObjectView } from "@/components/roadshow/motion";
import { Icon } from "@/components/roadshow/icon";
export const metadata = { title: "Submit a resource" };
const options = [
  ["submit-demo.yml", "Demo", "Include a working repository, screenshots and setup instructions."],
  ["submit-skill.yml", "Agent skill", "Share installation steps and an example of when to use the skill."],
  [
    "submit-presentation.yml",
    "Presentation",
    "Include the staff deck link, speaker notes and estimated length.",
  ],
] as const;
export default function Submit() {
  return (
    <>
      <section className="format-head directory">
        <div>
          <Link href="/resources" className="back">
            <Icon name="back" /> Resources
          </Link>
          <h1>Submit a resource</h1>
          <p>
            Choose a GitHub issue template. A maintainer reviews your submission before it appears in the
            toolbox.
          </p>
        </div>
        <ObjectView name="playbooks" />
      </section>
      <div className="rows">
        {options.map(([file, title, text]) => (
          <a key={file} className="submission" href={issueTemplateUrl(file)} target="_blank" rel="noreferrer">
            <div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
            <Icon name="out" />
          </a>
        ))}
      </div>
    </>
  );
}
