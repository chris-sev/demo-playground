import Link from "next/link";
import { Icon } from "@/components/roadshow/icon";
import { ObjectView } from "@/components/roadshow/motion";
export const metadata = { title: "Learn DevRel · Coming soon" };
export default function Learn() {
  return (
    <section className="format-head directory splash">
      <div>
        <Link className="back" href="/resources">
          <Icon name="back" size={17} /> Resources
        </Link>
        <h1>Learn DevRel</h1>
        <h2>Coming soon in V2</h2>
        <p>Practice leading a workshop, giving a live demo and hosting your first developer event.</p>
        <div className="actions">
          <Link className="primary" href="/playbooks">
            Explore event formats <Icon name="arrow" size={18} />
          </Link>
        </div>
      </div>
      <ObjectView name="learn" />
    </section>
  );
}
