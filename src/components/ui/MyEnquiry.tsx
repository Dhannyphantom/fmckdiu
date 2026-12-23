"use client";
import { useState } from "react";
import { EnquiryView, type EnqView } from "./EnquiryView";
import { api } from "@/lib/client";
export function MyEnquiry({ initial }: { initial: EnqView }) {
  const [e, setE] = useState(initial);
  return <EnquiryView e={e} onChange={async () => setE(await api<EnqView>(`/api/enquiries/${e.id}`))} />;
}
