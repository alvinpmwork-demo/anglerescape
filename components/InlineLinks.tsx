import type { ReactNode } from "react";
import Link from "next/link";
import { withProtectedEmail } from "@/components/ProtectedEmail";

// Inline internal link syntax inside content strings: [anchor text](/site/path/)
// Only same-site paths: a single leading "/", never "//" or "/\\". Anchor text cannot contain "]", the path cannot contain ")" or whitespace.
const INLINE_LINK = /\[([^\]]+)\]\((\/(?![/\\])[^)\s]*)\)/g;

/** Plain text of a string with [text](/path) reduced to "text"; use for React keys and attributes so link syntax never reaches the RSC payload. */
export function stripInlineLinks(text: string): string {
  return text.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1");
}

/** Render copy with [text](/internal/path/) turned into <Link>; other text keeps the protected-email handling. */
export function withInlineLinks(text: string): ReactNode {
  if (!text.includes("](/")) return withProtectedEmail(text);
  const nodes: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(INLINE_LINK)) {
    const start = m.index ?? 0;
    if (start > last) nodes.push(withProtectedEmail(text.slice(last, start)));
    nodes.push(
      <Link key={`link-${start}`} href={m[2]}>
        {m[1]}
      </Link>,
    );
    last = start + m[0].length;
  }
  if (last < text.length) nodes.push(withProtectedEmail(text.slice(last)));
  return nodes;
}
