import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { entries } from "@/lib/roadshow";
import { Icon, type IconName } from "./icon";
import { ObjectView } from "./motion";
import { Contents } from "./interactions";
import { Favorite, Copy } from "./controls";
import { Rows } from "./catalog";
import { Markdown } from "@/components/markdown";
import { ChecklistStatus } from "./interactions";
import { Feedback } from "./metrics";

export type Part = { heading: string; body: ReactNode };
export function parts(markdown: string, fallback: string, playbook?: string): Part[] {
  return markdown
    .split(/(?=^## )/m)
    .filter((chunk) => chunk.trim())
    .map((chunk) => {
      const heading = chunk.match(/^## (.+)/);
      const title = heading?.[1] || fallback;
      return {
        heading: title,
        body: (
          <Markdown checklist={playbook ? { slug: playbook, heading: title } : undefined}>
            {chunk.slice(heading?.[0].length || 0)}
          </Markdown>
        ),
      };
    });
}
type Props = {
  title: string;
  description: string;
  href: string;
  back: [string, string];
  object: string;
  parts: Part[];
  actions: ReactNode;
  picture?: ReactNode;
  related?: string[];
  note?: string;
  facts?: [IconName, string | undefined][];
  checklist?: string;
  supplement?: ReactNode;
};
export function Detail({
  title,
  description,
  href,
  back,
  object,
  parts,
  actions,
  picture,
  related,
  note,
  facts,
  checklist,
  supplement,
}: Props) {
  const more = related ? entries().filter((i) => related.includes(i.slug) && i.href !== href) : [];
  return (
    <>
      <section className="hero inner detail">
        <div className="intro">
          <Link className="back" href={back[0]}>
            <Icon name="back" size={17} />
            {back[1]}
          </Link>
          {note && <div className="kicker">{note}</div>}
          <h1>{title}</h1>
          <p>{description}</p>
          <div className="facts">
            {facts?.map(([k, text]) =>
              text ? (
                <span key={k}>
                  <Icon name={k} size={17} />
                  {text}
                </span>
              ) : null,
            )}
          </div>
          <div className="actions">
            {actions}
            <Favorite slug={href} title={title} full />
            <Copy />
          </div>
          {supplement}
        </div>
        {picture ?? <ObjectView name={object} />}
      </section>
      {(href.startsWith("/demos/") || href.startsWith("/playbooks/")) && <Feedback path={href} key={href} />}
      <div className="reading">
        <Contents headings={parts.map((p) => p.heading)} />
        <article>
          {checklist && <ChecklistStatus slug={checklist} />}
          {parts.map((p, n) => (
            <Fragment key={n}>
              <h2 id={"part-" + n} tabIndex={-1}>
                {p.heading}
              </h2>
              {p.body}
            </Fragment>
          ))}
        </article>
      </div>
      {more.length > 0 && (
        <section>
          <div className="section-title">
            <h2>Related resources</h2>
          </div>
          <Rows items={more} />
        </section>
      )}
    </>
  );
}
export function Start({ children }: { children: ReactNode }) {
  return (
    <a href="#part-0" className="primary">
      {children}
      <Icon name="down" size={18} />
    </a>
  );
}
export function List({ values }: { values: string[] }) {
  return (
    <ul>
      {values.map((v) => (
        <li key={v}>{v}</li>
      ))}
    </ul>
  );
}
