import Link from "next/link";
import { Icon } from "@/components/roadshow/icon";
import { Prop } from "@/components/roadshow/motion";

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

// Match cited titles only. The model never supplies a link target outside the catalog.
export function Reply({ answer, paths, links }: { answer: string; paths: string[]; links: Resources }) {
  const remaining = new Set(paths.filter((path) => Object.hasOwn(links, path)));
  const parts = [];
  let rest = answer;
  while (remaining.size) {
    let first = rest.length;
    let match = "";
    let length = 0;
    for (const path of remaining) {
      const title = links[path].title;
      const names = path.startsWith("/playbooks/") ? [title, title.replace(/ playbook$/, "")] : [title];
      for (const name of names) {
        const i = rest.toLowerCase().indexOf(name.toLowerCase());
        if (i < 0 || i > first || (i === first && name.length <= length)) continue;
        if (/[\p{L}\p{N}]/u.test((rest[i - 1] ?? "") + (rest[i + name.length] ?? ""))) continue;
        first = i;
        match = path;
        length = name.length;
      }
    }
    if (!match) break;
    parts.push(rest.slice(0, first), <ResourceLink key={match} path={match} resource={links[match]} />);
    remaining.delete(match);
    rest = rest.slice(first + length);
  }
  return (
    <>
      <p className="answer">
        {parts}
        {rest}
      </p>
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
