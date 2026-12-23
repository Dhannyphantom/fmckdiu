import { route, ok } from "@/lib/api";
import { db } from "@/lib/db";
export const GET = route({}, async () => ok((await db.find("drugs", {}, { sort: { genericName: 1 } })).map((d) => ({ slug: d.slug, name: d.genericName, brands: d.brandNames, drugClass: d.drugClass, forms: d.dosageForms }))));
