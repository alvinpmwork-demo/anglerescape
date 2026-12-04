import { readFileSync } from "node:fs";
import { join } from "node:path";
import { minifyCss, seasonInitScript, seasonTheme } from "@/lib/season";

// Read at build time (static export) and inlined, so the decoration adds no request.
const css = seasonTheme ? minifyCss(readFileSync(join(process.cwd(), "lib/season.css"), "utf8")) : "";

/** Head-first synchronous script (sets data-season before first paint) plus the scoped holiday CSS. */
export function SeasonHead() {
  if (!seasonTheme) return null;
  return (
    <>
      <script id="season-init" dangerouslySetInnerHTML={{ __html: seasonInitScript() }} />
      <style id="season-css" dangerouslySetInnerHTML={{ __html: css }} />
    </>
  );
}
