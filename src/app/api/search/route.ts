import { route, ok } from "@/lib/api";
import { db } from "@/lib/db";
import { listPublished, cardOf } from "@/lib/content";

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
// tiny curated synonym map (generic <-> brand / spelling variants)
const SYN: Record<string, string[]> = { acetaminophen: ["paracetamol"], panadol: ["paracetamol"], amoxil: ["amoxicillin"], rocephin: ["ceftriaxone"], glucophage: ["metformin"], coartem: ["artemether-lumefantrine"], norvasc: ["amlodipine"], paracetemol: ["paracetamol"], amoxycillin: ["amoxicillin"] };

export const GET = route({ limit: { key: "search", max: 60, windowMs: 60_000 } }, async ({ req }) => {
  const q = norm(req.nextUrl.searchParams.get("q") ?? "").trim();
  if (q.length < 2) return ok({ drugs: [], publications: [], faqs: [] });
  const terms = [q, ...(SYN[q] ?? [])];
  const hit = (s: string) => terms.some((t) => norm(s).includes(t));
  const [drugs, pubs, faqs] = await Promise.all([db.find("drugs"), listPublished(), db.find("faqs", { published: true })]);
  return ok({
    drugs: drugs.filter((d) => hit(`${d.genericName} ${(d.brandNames ?? []).join(" ")} ${d.drugClass}`)).slice(0, 6).map((d) => ({ slug: d.slug, name: d.genericName, brands: d.brandNames, drugClass: d.drugClass })),
    publications: pubs.filter((p) => hit(`${p.title} ${p.summary} ${(p.tags ?? []).join(" ")} ${p.category}`)).slice(0, 8).map(cardOf),
    faqs: faqs.filter((f) => hit(`${f.question} ${f.answer}`)).slice(0, 4).map((f) => ({ id: f._id, question: f.question })),
  });
});
