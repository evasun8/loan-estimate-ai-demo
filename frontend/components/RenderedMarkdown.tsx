import ReactMarkdown from "react-markdown";

interface RenderedMarkdownProps {
  content: string;
}

// Shared markdown renderer for content sourced from the RAG docs / QA cache
// (backend-owned markdown, not user input — see FE-22/FE-23). Maps markdown
// elements to hand-styled Tailwind classes matching the rest of the site's
// typography, rather than pulling in @tailwindcss/typography for the
// handful of elements this content actually uses (headings, paragraphs,
// bold, lists).
export function RenderedMarkdown({ content }: RenderedMarkdownProps) {
  return (
    <ReactMarkdown
      components={{
        h1: ({ children }) => (
          <h1 className="mb-3 text-xl font-bold text-primary">{children}</h1>
        ),
        h2: ({ children }) => (
          <h2 className="mt-4 mb-2 text-lg font-semibold">{children}</h2>
        ),
        p: ({ children }) => (
          <p className="mb-3 text-sm leading-relaxed">{children}</p>
        ),
        strong: ({ children }) => (
          <strong className="font-semibold">{children}</strong>
        ),
        ul: ({ children }) => (
          <ul className="mb-3 list-disc space-y-1 pl-5 text-sm leading-relaxed">
            {children}
          </ul>
        ),
        ol: ({ children }) => (
          <ol className="mb-3 list-decimal space-y-1 pl-5 text-sm leading-relaxed">
            {children}
          </ol>
        ),
        li: ({ children }) => <li>{children}</li>,
        a: ({ href, children }) => (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline underline-offset-2"
          >
            {children}
          </a>
        ),
      }}
    >
      {content}
    </ReactMarkdown>
  );
}
