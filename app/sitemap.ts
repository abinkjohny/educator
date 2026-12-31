import type { MetadataRoute } from "next";
import { PAGES } from "@/lib/pages";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.filter((entry) => entry.hasPage && entry.canonical === entry.path).map(
    (entry) => ({ url: new URL(entry.path, SITE_URL).href }),
  );
}
