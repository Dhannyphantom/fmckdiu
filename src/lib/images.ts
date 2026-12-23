/** Real Pexels photos (free licence). Verified photo IDs; served from Pexels' CDN with size params. */
export const px = (id: string | number, w = 900) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;

export const pxSet = (id: string | number) => `${px(id, 480)} 480w, ${px(id, 900)} 900w, ${px(id, 1400)} 1400w`;

export const HERO = { main: "19471013", consult: "8657372", pills: "7659891", lab: "8666432", team: "15114245" };

const POOL = ["8657294", "19471014", "7659891", "4492093", "8666432", "15114245", "38774686", "9629685", "4047011", "19471016", "8657372", "5934413", "19471015", "3850672", "8569645", "39714942"];

const BY_TYPE: Record<string, string[]> = {
  bulletin: ["8666432", "9629685", "4047011"],
  newsletter: ["15114245", "19471016", "3850672"],
  video: ["19471015", "8569645", "39714942"],
};

/** Use the publication's own image if set; otherwise pick a stable photo from a themed pool. */
export function imageFor(p: { image?: string; slug?: string; type?: string; coverTheme?: number }): string {
  if (p.image && /^https:\/\//.test(p.image)) return p.image;
  const pool = BY_TYPE[p.type ?? ""] ?? POOL;
  let h = 0;
  for (const c of p.slug ?? "") h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return px(pool[(h + (p.coverTheme ?? 0)) % pool.length]);
}

/** Resize a Pexels URL to a given width (leaves other hosts untouched). */
export function sized(url: string, w: number) {
  if (!url.includes("images.pexels.com")) return url;
  const u = new URL(url);
  u.searchParams.set("auto", "compress");
  u.searchParams.set("cs", "tinysrgb");
  u.searchParams.set("w", String(w));
  return u.toString();
}
