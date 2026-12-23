import { PageHead } from "@/components/admin/kit";
import { Analytics } from "@/components/admin/Analytics";
export const metadata = { title: "Reports" };
export default function Page() { return (<><PageHead title="Reports & analytics" sub="Aggregated, de-identified reporting. Exports suppress counts below 5." /><Analytics full /></>); }
