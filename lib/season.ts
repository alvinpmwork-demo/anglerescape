// Single source of truth for the holiday decoration window. The inline head
// script, the unit tests, the build check and the docs all read these values.
// Dates are the visitor's local calendar dates, inclusive. The years are fixed
// on purpose: the decoration does not come back by itself next year.
export const seasonStart = { year: 2026, month: 12, day: 10 } as const;
export const seasonEnd = { year: 2027, month: 1, day: 6 } as const;
export const seasonStorageKey = "anglerescape:season:xmas";
export const seasonScriptMaxBytes = 1024;

/** Build-time master switch: NEXT_PUBLIC_SEASON_THEME=0 outputs nothing at all. */
export const seasonTheme = process.env.NEXT_PUBLIC_SEASON_THEME !== "0";

const dateKey = (year: number, month: number, day: number) => year * 10000 + month * 100 + day;
export const seasonStartKey = dateKey(seasonStart.year, seasonStart.month, seasonStart.day);
export const seasonEndKey = dateKey(seasonEnd.year, seasonEnd.month, seasonEnd.day);

/** True when the local calendar date of `date` is inside the window. */
export function inSeasonWindow(date: Date): boolean {
  const key = dateKey(date.getFullYear(), date.getMonth() + 1, date.getDate());
  return key >= seasonStartKey && key <= seasonEndKey;
}

export interface SeasonInput {
  now: Date;
  /** location.search, e.g. "?season=xmas" */
  search?: string;
  /** localStorage value of seasonStorageKey, null when absent or unreadable */
  stored?: string | null;
}

/**
 * Reference behaviour of the inline script.
 * ui: the footer switch is shown. on: data-season="xmas" is set.
 * ?season=xmas forces on and ?season=off forces off (preview only, never stored).
 * Otherwise the decoration is on inside the window unless the visitor turned it off.
 */
export function seasonDecision({ now, search = "", stored = null }: SeasonInput): { ui: boolean; on: boolean } {
  const forced = /[?&]season=(xmas|off)(&|$)/.exec(search)?.[1];
  const inWindow = inSeasonWindow(now);
  return {
    ui: forced === "xmas" || inWindow,
    on: forced === "xmas" || (forced !== "off" && inWindow && stored !== "off"),
  };
}

/** The synchronous head script, generated from the constants above. */
export function seasonInitScript(): string {
  return (
    'try{var h=document.documentElement,q=/[?&]season=(xmas|off)(&|$)/.exec(location.search),f=q&&q[1],' +
    "d=new Date,k=d.getFullYear()*1e4+d.getMonth()*100+100+d.getDate()," +
    `w=k>=${seasonStartKey}&&k<=${seasonEndKey},o;` +
    `try{o=localStorage.getItem("${seasonStorageKey}")==="off"}catch(e){}` +
    'if(f=="xmas"||w)h.setAttribute("data-season-ui","");' +
    'if(f=="xmas"||w&&!o&&f!="off")h.setAttribute("data-season","xmas")}catch(e){}'
  );
}

/** Drops comments and extra whitespace; the stylesheet is small and plain. */
export function minifyCss(css: string): string {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{};,>])\s*/g, "$1")
    .replace(/;}/g, "}")
    .trim();
}
