import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/server/env";

const BLOCKED_CRAWLERS = [
  "AhrefsBot",
  "SERankingBacklinksBot",
  "MJ12bot",
  "SemrushBot",
  "DotBot",
  "BLEXBot",
  "DataForSeoBot",
  "Amazonbot",
  "PetalBot",
];

export default function robots(): MetadataRoute.Robots {
  const base = getSiteUrl();
  return {
    rules: [
      // The WordNet shards are lookup data for the Thesaurus page, not pages to index; query variants of
      // /thesaurus are duplicates of the canonical page and would each be a separate render.
      { userAgent: "*", allow: "/", disallow: ["/dashboard", "/admin", "/api", "/checkout", "/cart", "/wordnet/", "/thesaurus?"] },
      // SEO-tool and bulk crawlers (they gave no search traffic but ran ~250k dictionary renders in 3 days).
      { userAgent: BLOCKED_CRAWLERS, disallow: "/" },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
