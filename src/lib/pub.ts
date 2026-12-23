const TYPE: Record<string, string> = { article: "Article", bulletin: "Safety bulletin", infographic: "Infographic", video: "Video", newsletter: "Newsletter", resource: "Resource" };
export const typeLabel = (t: string) => TYPE[t] ?? t;
export const hrefOf = (p: { type: string; slug: string }) => (p.type === "bulletin" ? `/drug-alerts/${p.slug}` : p.type === "infographic" ? `/infographics/${p.slug}` : `/publications/${p.slug}`);
