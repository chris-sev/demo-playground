"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Prop } from "./motion";
import { Icon } from "./icon";
import { record } from "@/lib/usage";

export function Ask() {
  const router = useRouter();
  const [error, setError] = useState(false);
  return (
    <div className="ask" data-prop="jessicai">
      <Link href="/jessicai" data-action="open_planner">
        <Prop name="jessicai" />
        Ask JessicAI
      </Link>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const text = String(new FormData(e.currentTarget).get("prompt") || "").trim();
          try {
            if (text) sessionStorage.setItem("toolbox-question", text);
          } catch {
            setError(true);
            return;
          }
          void record("open_planner");
          router.push("/jessicai");
        }}
      >
        <input
          aria-label="Ask JessicAI about an event"
          placeholder="Help me plan a meetup in Denver for 50 people…"
          name="prompt"
          maxLength={1200}
          autoComplete="off"
        />
        <button aria-label="Open event planner">
          <Icon name="arrow" />
        </button>
      </form>
      {error && <Link href="/jessicai">Open planner without browser storage</Link>}
    </div>
  );
}
