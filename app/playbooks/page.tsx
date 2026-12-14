import Link from "next/link";
import { EventGrid } from "@/components/roadshow/catalog";
import { Icon } from "@/components/roadshow/icon";
import { events } from "@/lib/roadshow";
export const metadata = { title: "Event formats" };
export default function Playbooks() {
  return (
    <>
      <Link href="/" className="back">
        <Icon name="back" size={17} /> Home
      </Link>
      <EventGrid items={events()} />
    </>
  );
}
