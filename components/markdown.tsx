import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Task } from "./roadshow/interactions";

export function Markdown({
  children,
  checklist,
}: {
  children: string;
  checklist?: { slug: string; heading: string };
}) {
  if (!children) return null;
  return (
    <div className="prose-showcase">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          ...(checklist && {
            // GFM creates a synthetic input. The list item holds the actual source text.
            input: () => null,
            li: ({ node, children: content, ...props }) => {
              const first = node?.children[0];
              if (first?.type !== "element" || first.tagName !== "input" || !node?.position)
                return <li {...props}>{content}</li>;
              const text = children.slice(node.position.start.offset, node.position.end.offset);
              return (
                <li {...props}>
                  <label>
                    <Task
                      group={checklist.slug}
                      task={checklist.heading + "\n" + text}
                      initial={Boolean(first.properties.checked)}
                    />
                    {content}
                  </label>
                </li>
              );
            },
          }),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
