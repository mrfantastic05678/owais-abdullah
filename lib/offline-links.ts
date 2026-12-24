/**
 * Project links that returned "not found" for visitors when last checked
 * (2026-12-24): removed deployments, expired domains and private repositories.
 * They are hidden everywhere on the site. Delete a line once its address works.
 */
const OFFLINE_LINKS = new Set(
  [
    "https://admin.oneklickdigi.com/",
    "https://agency-crm-ecru.vercel.app/",
    "https://al-rehman.vercel.app/",
    "https://artpromptspro.com/",
    "https://blog-site-green-one.vercel.app/",
    "https://burraq-digits.vercel.app/",
    "https://furniture-mart-pk.vercel.app/",
    "https://gigbillow.vercel.app/",
    "https://hashtag-tech.vercel.app/",
    "https://rentparlo.vercel.app/",
    "https://resume-builder-phi-olive.vercel.app/",
    "https://shopmate.octively.com",
    "https://teamflow-sigma-opal.vercel.app/",
    "https://github.com/MrOwaisAbdullah/Digital-FTE",
    "https://github.com/MrOwaisAbdullah/Owais-Abdullah",
    "https://github.com/MrOwaisAbdullah/Shopmate-fte",
    "https://github.com/MrOwaisAbdullah/owais-content-factory",
    "https://github.com/MrOwaisAbdullah/shopify-multistore-mcp",
  ].map(normalise)
);

function normalise(url: string) {
  return url.trim().toLowerCase().replace(/\/+$/, "");
}

/** The address if visitors can open it, otherwise undefined. */
export function workingLink(url: string | null | undefined): string | undefined {
  if (!url || url === "#") return undefined;
  return OFFLINE_LINKS.has(normalise(url)) ? undefined : url;
}
