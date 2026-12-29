import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

// dir="auto" on each block lets Arabic and English paragraphs each read in their own direction.
const components: Components = {
  p: ({ children }) => (
    <p dir="auto" className="my-2 leading-7 first:mt-0 last:mb-0">
      {children}
    </p>
  ),
  h1: ({ children }) => (
    <h1 dir="auto" className="mt-3 mb-2 text-lg font-bold first:mt-0">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 dir="auto" className="mt-3 mb-2 text-base font-bold first:mt-0">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 dir="auto" className="mt-3 mb-1 text-base font-semibold first:mt-0">
      {children}
    </h3>
  ),
  ul: ({ children }) => (
    <ul dir="auto" className="my-2 list-disc space-y-1 ps-5 first:mt-0 last:mb-0">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol dir="auto" className="my-2 list-decimal space-y-1 ps-5 first:mt-0 last:mb-0">
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="leading-7">{children}</li>,
  strong: ({ children }) => <strong className="font-bold">{children}</strong>,
  a: ({ children, href }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="font-medium text-primary underline underline-offset-2"
    >
      {children}
    </a>
  ),
  blockquote: ({ children }) => (
    <blockquote dir="auto" className="my-2 border-s-2 border-border ps-3 text-muted-foreground">
      {children}
    </blockquote>
  ),
  hr: () => <hr className="my-3 border-border" />,
  code: ({ children }) => (
    <code dir="ltr" className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em]">
      {children}
    </code>
  ),
  pre: ({ children }) => (
    <pre
      dir="ltr"
      className="my-2 overflow-x-auto rounded-lg bg-muted p-3 text-start text-sm [&>code]:bg-transparent [&>code]:p-0"
    >
      {children}
    </pre>
  ),
  table: ({ children }) => (
    <div className="my-3 max-w-full overflow-x-auto rounded-lg border border-border first:mt-0 last:mb-0">
      <table dir="auto" className="w-full border-collapse text-sm">
        {children}
      </table>
    </div>
  ),
  thead: ({ children }) => <thead className="bg-table-header">{children}</thead>,
  th: ({ children }) => (
    <th className="border-b border-border px-3 py-2 text-start font-semibold whitespace-nowrap not-last:border-e">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="border-border px-3 py-2 text-start whitespace-nowrap not-last:border-e [tr:not(:last-child)>&]:border-b">
      {children}
    </td>
  ),
};

export function MarkdownMessage({ content }: { content: string }) {
  return (
    <div className="min-w-0 break-words">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
