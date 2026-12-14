import Link from "next/link";
import { Icon } from "@/components/roadshow/icon";
import { Case } from "@/components/roadshow/motion";
import { Ask } from "@/components/roadshow/ask";
import { EventGrid, Rows } from "@/components/roadshow/catalog";
import { entries, events } from "@/lib/roadshow";
export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="intro">
          <h1>
            DevRel <br />
            in a box
          </h1>
          <p>Plan a meetup, rehearse a talk, or find an Auth0 demo your audience can try.</p>
          <div className="actions">
            <a className="primary" href="#formats">
              Plan an event <Icon name="down" size={18} />
            </a>
            <Link className="simple" href="/resources">
              Browse resources <Icon name="arrow" size={18} />
            </Link>
          </div>
        </div>
        <Case />
      </section>
      <Ask />
      <EventGrid home items={events()} />
      <div className="section-title">
        <h2>For your first event</h2>
        <Link href="/resources">
          All resources <Icon name="arrow" size={17} />
        </Link>
      </div>
      <Rows items={entries().filter((i) => ["dev-night", "party-animals"].includes(i.slug))} />
    </>
  );
}
