"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Icon } from "./icon";
import { useBookmarks } from "./controls";

export function Header({ resources }: { resources: string[] }) {
  const saved = useBookmarks();
  const count = resources.filter((href) => saved.has(href)).length;
  const path = usePathname().split("/")[1];
  const [expanded, setExpanded] = useState(false);
  const current =
    path === "formats"
      ? "playbooks"
      : ["demos", "skills", "presentations", "submit"].includes(path)
        ? "resources"
        : path;
  return (
    <>
      <a href="#content" className="skip">
        Skip to content
      </a>
      <header
        onKeyDown={(e) => {
          if (e.key === "Escape") setExpanded(false);
        }}
        onClick={(e) => {
          if ((e.target as Element).closest("a")) setExpanded(false);
        }}
      >
        <div className="bar">
          <Link href="/" className="brand">
            <svg aria-hidden="true" viewBox="0 0 48 48" fill="#ff5117" width="37" height="37">
              {Array.from({ length: 10 }, (_, n) => (
                <rect
                  key={n}
                  x="22.25"
                  y="1"
                  width="3.5"
                  height="46"
                  transform={"rotate(" + n * 18 + " 24 24)"}
                />
              ))}
            </svg>
            DevRel Toolbox
          </Link>
          <nav id="nav">
            {[
              ["playbooks", "Event formats"],
              ["resources", "Resources"],
              ["people", "People & partners"],
              ["jessicai", "JessicAI"],
              ["learn", "Learn"],
            ].map(([key, title]) => (
              <Link key={key} href={"/" + key} aria-current={current === key ? "page" : undefined}>
                {title}
              </Link>
            ))}
          </nav>
          {(count > 0 || path === "saved") && (
            <Link
              href="/saved"
              className="key"
              title="Resources saved in this browser"
              aria-current={path === "saved" ? "page" : undefined}
            >
              <Icon name="saved" size={18} /> Saved
              {count > 0 && <span className="saved-count">{count}</span>}
            </Link>
          )}
          <button
            className="hamburger"
            aria-expanded={expanded}
            aria-controls="nav"
            aria-label="Menu"
            onClick={() => setExpanded(!expanded)}
          >
            <Icon name={expanded ? "close" : "menu"} />
          </button>
        </div>
      </header>
    </>
  );
}
