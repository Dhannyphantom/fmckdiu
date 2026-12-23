import { EnquiryDetail } from "@/components/admin/EnquiryDetail";
export const metadata = { title: "Enquiry" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) { return <EnquiryDetail id={(await params).id} />; }
