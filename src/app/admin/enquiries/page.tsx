import { Suspense } from "react";
import { PageHead } from "@/components/admin/kit";
import { EnquiryList } from "@/components/admin/EnquiryList";
export const metadata = { title: "Enquiries" };
export default function Page() { return (<><PageHead title="Drug enquiries" sub="Triage, assign, research, review and deliver." /><Suspense><EnquiryList /></Suspense></>); }
