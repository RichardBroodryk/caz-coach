import type { MetadataRoute } from "next";
import { DRILLS } from "@/data/drills";
import { site } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/build/", "/drills/", "/season/", "/squad/", "/coach/", "/pricing/", "/founders/", "/legal/"];
  return [
    ...pages.map((p) => ({ url: `${site.url}${p || "/"}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 })),
    ...DRILLS.map((d) => ({ url: `${site.url}/drills/${d.id}/`, changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}
