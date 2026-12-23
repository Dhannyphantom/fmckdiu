import { ContentEditor } from "@/components/admin/ContentEditor";
export const metadata = { title: "Edit publication" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) { return <ContentEditor id={(await params).id} />; }
