export const SITE_TITLE = "educator — Interactive Computer Science Learning";
export const SITE_DESCRIPTION =
  "Open-source interactive Computer Science learning and examination preparation platform.";

const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;

/**
 * Public address, used in canonical links and the sitemap. It is read during the
 * build. Vercel provides it; set `SITE_URL` when hosting anywhere else.
 */
export const SITE_URL =
  process.env.SITE_URL || (vercelHost ? `https://${vercelHost}` : "http://localhost:3000");
