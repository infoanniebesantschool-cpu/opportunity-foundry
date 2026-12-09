import type { ReactNode } from "react";

function renderInline(text: string): ReactNode[] {
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return <em key={idx}>{part.slice(1, -1)}</em>;
    }
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const label = linkMatch[1] ?? "";
      const rawHref = linkMatch[2] ?? "";
      const safeHref =
        rawHref.startsWith("https://") || rawHref.startsWith("http://") || rawHref.startsWith("/")
          ? rawHref
          : null;
      if (safeHref) {
        const isExternal = safeHref.startsWith("http");
        return (
          <a
            key={idx}
            href={safeHref}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noopener noreferrer" : undefined}
          >
            {label}
          </a>
        );
      }
    }
    return part;
  });
}

/**
 * Safely renders stored CMS paragraph/markdown blocks using the `.blog-article`
 * typography rules without raw HTML injection.
 */
export function ArticleContent({ blocks, className }: { blocks: string[]; className?: string }) {
  return (
    <div className={className ? `blog-article ${className}` : "blog-article"}>
      {blocks.map((raw, index) => {
        const block = raw.trim();
        if (!block) return null;
        const key = `${index}-${block.slice(0, 32)}`;

        if (block.startsWith("### ")) {
          return <h3 key={key}>{renderInline(block.slice(4))}</h3>;
        }
        if (block.startsWith("## ")) {
          return <h2 key={key}>{renderInline(block.slice(3))}</h2>;
        }
        if (block.startsWith("# ")) {
          return <h2 key={key}>{renderInline(block.slice(2))}</h2>;
        }
        if (block.startsWith("> ")) {
          return (
            <blockquote key={key}>
              <p>{renderInline(block.slice(2))}</p>
            </blockquote>
          );
        }

        const lines = block.split("\n").map((l) => l.trim());
        if (lines.length > 0 && lines.every((l) => /^[-*]\s+/.test(l))) {
          return (
            <ul key={key}>
              {lines.map((l, i) => (
                <li key={i}>{renderInline(l.replace(/^[-*]\s+/, ""))}</li>
              ))}
            </ul>
          );
        }
        if (lines.length > 0 && lines.every((l) => /^\d+\.\s+/.test(l))) {
          return (
            <ol key={key}>
              {lines.map((l, i) => (
                <li key={i}>{renderInline(l.replace(/^\d+\.\s+/, ""))}</li>
              ))}
            </ol>
          );
        }

        return <p key={key}>{renderInline(block)}</p>;
      })}
    </div>
  );
}
