import type { ReactNode } from "react";

function getSafeImageSrc(rawSrc: string): string | null {
  const src = rawSrc.trim();
  if (
    src.startsWith("https://") ||
    src.startsWith("http://") ||
    src.startsWith("/api/public/media/") ||
    src.startsWith("/__l5e/assets-v1/")
  ) {
    return src;
  }
  return null;
}

function renderInline(text: string): ReactNode[] {
  const tokenRegex = /(!\[[^\]]*\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    const imgMatch = part.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgMatch) {
      const alt = imgMatch[1] ?? "";
      const safeSrc = getSafeImageSrc(imgMatch[2] ?? "");
      if (safeSrc) {
        return (
          <img
            key={idx}
            src={safeSrc}
            alt={alt}
            loading="lazy"
            decoding="async"
            className="my-3 block rounded-md shadow-soft"
          />
        );
      }
    }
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

type StandaloneImage = {
  alt: string;
  src: string;
};

function parseStandaloneImage(block: string): StandaloneImage | null {
  const match = block.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
  if (!match) return null;
  const safeSrc = getSafeImageSrc(match[2] ?? "");
  if (!safeSrc) return null;
  return {
    alt: (match[1] ?? "").trim(),
    src: safeSrc,
  };
}

/**
 * Safely renders stored CMS paragraph/markdown blocks using the `.blog-article`
 * typography rules without raw HTML injection.
 */
export function ArticleContent({ blocks, className }: { blocks: string[]; className?: string }) {
  const nodes: ReactNode[] = [];
  let pendingImages: StandaloneImage[] = [];

  const flushPendingImages = (keyPrefix: string) => {
    if (pendingImages.length === 0) return;
    const group = pendingImages;
    pendingImages = [];

    if (group.length === 1) {
      const img = group[0]!;
      nodes.push(
        <figure key={`${keyPrefix}-img-0`} className="my-6">
          <img
            src={img.src}
            alt={img.alt}
            loading="lazy"
            decoding="async"
            className="w-full rounded-md object-cover shadow-soft"
          />
        </figure>,
      );
      return;
    }

    nodes.push(
      <div key={`${keyPrefix}-gallery`} className="my-6 grid gap-4 sm:grid-cols-2">
        {group.map((img, i) => (
          <figure key={`${keyPrefix}-img-${i}`} className="overflow-hidden rounded-md bg-muted">
            <img
              src={img.src}
              alt={img.alt}
              loading="lazy"
              decoding="async"
              className="aspect-[4/3] w-full object-cover shadow-soft"
            />
          </figure>
        ))}
      </div>,
    );
  };

  blocks.forEach((raw, index) => {
    const block = raw.trim();
    if (!block) return;

    const standaloneImg = parseStandaloneImage(block);
    if (standaloneImg) {
      pendingImages.push(standaloneImg);
      return;
    }

    flushPendingImages(`before-${index}`);
    const key = `${index}-${block.slice(0, 32)}`;

    if (block.startsWith("### ")) {
      nodes.push(<h3 key={key}>{renderInline(block.slice(4))}</h3>);
      return;
    }
    if (block.startsWith("## ")) {
      nodes.push(<h2 key={key}>{renderInline(block.slice(3))}</h2>);
      return;
    }
    if (block.startsWith("# ")) {
      nodes.push(<h2 key={key}>{renderInline(block.slice(2))}</h2>);
      return;
    }
    if (block.startsWith("> ")) {
      nodes.push(
        <blockquote key={key}>
          <p>{renderInline(block.slice(2))}</p>
        </blockquote>,
      );
      return;
    }

    const lines = block.split("\n").map((l) => l.trim());
    if (lines.length > 0 && lines.every((l) => /^[-*]\s+/.test(l))) {
      nodes.push(
        <ul key={key}>
          {lines.map((l, i) => (
            <li key={i}>{renderInline(l.replace(/^[-*]\s+/, ""))}</li>
          ))}
        </ul>,
      );
      return;
    }
    if (lines.length > 0 && lines.every((l) => /^\d+\.\s+/.test(l))) {
      nodes.push(
        <ol key={key}>
          {lines.map((l, i) => (
            <li key={i}>{renderInline(l.replace(/^\d+\.\s+/, ""))}</li>
          ))}
        </ol>,
      );
      return;
    }

    nodes.push(<p key={key}>{renderInline(block)}</p>);
  });

  flushPendingImages("end");

  return (
    <div className={className ? `blog-article ${className}` : "blog-article"}>
      {nodes}
    </div>
  );
}
