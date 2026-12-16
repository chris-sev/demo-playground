import Link from "next/link";
import { Icon } from "@/components/roadshow/icon";
import { Prop } from "@/components/roadshow/motion";
import { Copy } from "@/components/roadshow/controls";
import { blockText, sourcePaths, type Brief, type ReplyBlock } from "@/lib/plan";
import Markdown from "react-markdown";

export type Resource = { title: string; model: string; sample?: boolean };
export type Resources = Record<string, Resource>;

export function ResourceLink({ path, resource }: { path: string; resource: Resource }) {
  return (
    <Link
      href={path}
      className="resource-mention"
      data-prop={resource.model}
      data-action="cta_resource"
      data-resource={path}
    >
      <Prop name={resource.model} />
      <span>
        {resource.title}
        {resource.sample && " · Sample"}
      </span>
      <Icon name="arrow" size={15} />
    </Link>
  );
}

export function PendingReply({
  question,
  brief,
  links,
}: {
  question: string;
  brief: Brief;
  links: Resources;
}) {
  const matches = sourcePaths(question, brief, Object.keys(links)).slice(0, 2);
  return (
    <div className="reply-pending">
      <div className="reply-progress">
        <span aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        {matches.length ? "Reading the Toolbox" : "Checking the Toolbox"}
      </div>
      {matches.length > 0 && (
        <div className="answer-links">
          {matches.map((path) => (
            <ResourceLink key={path} path={path} resource={links[path]} />
          ))}
        </div>
      )}
    </div>
  );
}

const views = {
  agenda: { icon: "clock", metric: "copy_agenda" },
  budget: { icon: "list", metric: "copy_list" },
  steps: { icon: "check", metric: "copy_list" },
  draft: { icon: "presentations", metric: "copy_invitation" },
  command: { icon: "demos", metric: "copy_install" },
} as const;

function ResponseCard({ block }: { block: ReplyBlock }) {
  const { kind, title, items } = block;
  const view = views[kind];
  const text = blockText(block);
  return (
    <section className={"response-card response-" + kind} aria-label={title}>
      <div className="response-heading">
        <Icon name={view.icon} size={19} />
        <h3>{title}</h3>
        <Copy label="Copy" metric={view.metric} value={text} />
      </div>
      {kind === "draft" ? (
        <div className="response-letter">{text}</div>
      ) : kind === "command" ? (
        <pre>
          <code>{text}</code>
        </pre>
      ) : kind === "budget" ? (
        <dl>
          {items.map(({ label, detail }, index) => (
            <div key={index}>
              <dt>{label}</dt>
              <dd>{detail}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <ol>
          {items.map(({ label, detail }, index) => (
            <li key={index}>
              {kind === "agenda" ? (
                <span className="slot-time">{label}</span>
              ) : (
                <span className="step-number" aria-hidden="true">
                  {index + 1}
                </span>
              )}
              <div>
                {kind === "steps" && label && <strong>{label}</strong>}
                {detail}
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

// Match cited titles only. The model never supplies a link target outside the catalog.
export function Reply({
  answer,
  paths,
  links,
  block,
}: {
  answer: string;
  paths: string[];
  links: Resources;
  block?: ReplyBlock | null;
}) {
  const remaining = new Set(paths.filter((path) => Object.hasOwn(links, path)));
  const parts = [];
  let rest = answer;
  const formatted = /(?:^|\n)\s*(?:[-*#] |\d+[.)] )|\*\*|`|\]\(/.test(answer);
  while (!formatted && remaining.size) {
    let first = rest.length;
    let match = "";
    let length = 0;
    for (const path of remaining) {
      const title = links[path].title;
      const i = rest.toLowerCase().indexOf(title.toLowerCase());
      if (i < 0 || i > first || (i === first && title.length <= length)) continue;
      if (/[\p{L}\p{N}]/u.test((rest[i - 1] ?? "") + (rest[i + title.length] ?? ""))) continue;
      first = i;
      match = path;
      length = title.length;
    }
    if (!match) break;
    parts.push(rest.slice(0, first), <ResourceLink key={match} path={match} resource={links[match]} />);
    remaining.delete(match);
    rest = rest.slice(first + length);
  }
  return (
    <>
      {formatted ? (
        <div className="answer reply-prose">
          <Markdown
            skipHtml
            unwrapDisallowed
            allowedElements={["p", "strong", "em", "code", "pre", "br", "ol", "ul", "li"]}
          >
            {answer}
          </Markdown>
        </div>
      ) : (
        <p className="answer">
          {parts}
          {rest}
        </p>
      )}
      {block && <ResponseCard block={block} />}
      {remaining.size > 0 && (
        <div className="answer-links">
          {Array.from(remaining, (path) => (
            <ResourceLink key={path} path={path} resource={links[path]} />
          ))}
        </div>
      )}
    </>
  );
}
