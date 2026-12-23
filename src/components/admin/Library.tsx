"use client";
import { useState } from "react";
import { Plus } from "lucide-react";
import { api, useFetch } from "@/lib/client";
import { Tabs } from "@/components/ui/Tabs";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Field, Area, Select } from "@/components/ui/Field";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Panel, Table, Loading, PageHead } from "./kit";
import { useToast } from "@/components/motion/Providers";

/* eslint-disable @typescript-eslint/no-explicit-any */
const L = ["indications", "contraindications", "warnings", "adverseEffects", "interactions", "monitoring", "counselling"] as const;
const nl = (a?: string[]) => (a ?? []).join("\n");
export function LibraryAdmin() {
  const [tab, setTab] = useState("drugs"); const toast = useToast();
  const drugs = useFetch<any[]>("/api/admin/drugs"), faqs = useFetch<any[]>("/api/admin/faqs");
  const [d, setD] = useState<any>(null); const [fq, setFq] = useState<any>(null);
  const save = async (url: string, body: any, done: () => void) => { try { await api(url, { body }); toast("Saved"); done(); } catch (x) { toast((x as Error).message, "error"); } };
  return (
    <>
      <PageHead title="Knowledge library" sub="Drug monographs and FAQs. Each needs a reviewer and review date." actions={<Button onClick={() => (tab === "drugs" ? setD({ slug: "", genericName: "", drugClass: "", overview: "", dose: "", brandNames: [], dosageForms: [], routes: [], verificationStatus: "pending-review" }) : setFq({ question: "", answer: "", topic: "General", published: true }))}><Plus size={15} />Add</Button>} />
      <Tabs items={[{ value: "drugs", label: "Drugs" }, { value: "faqs", label: "FAQs" }]} value={tab} onChange={setTab} className="mb-5" />
      {tab === "drugs" && <Panel>{drugs.loading ? <Loading /> : <Table head={["Drug", "Class", "Review", "Last reviewed", ""]}>{(drugs.data ?? []).map((x) => <tr key={x._id}><td><b>{x.genericName}</b><span className="block text-xs text-ink-3">{(x.brandNames ?? []).join(", ")}</span></td><td>{x.drugClass}</td><td><StatusBadge status={x.verificationStatus === "verified" ? "verified" : "pending"} label={x.verificationStatus} /></td><td className="text-xs">{x.lastReviewed}</td><td><Button size="sm" variant="soft" onClick={() => setD({ ...x, id: x._id })}>Edit</Button></td></tr>)}</Table>}</Panel>}
      {tab === "faqs" && <Panel>{faqs.loading ? <Loading /> : <Table head={["Question", "Topic", "Published", ""]}>{(faqs.data ?? []).map((x) => <tr key={x._id}><td className="max-w-md">{x.question}</td><td>{x.topic}</td><td>{x.published ? "Yes" : "No"}</td><td><Button size="sm" variant="soft" onClick={() => setFq({ ...x, id: x._id })}>Edit</Button></td></tr>)}</Table>}</Panel>}
      <Modal wide open={!!d} onClose={() => setD(null)} title={d?.id ? "Edit drug" : "Add drug"}>
        {d && <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Generic name" value={d.genericName} onChange={(e) => setD({ ...d, genericName: e.target.value, slug: d.id ? d.slug : e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-") })} /><Field label="Slug" value={d.slug} onChange={(e) => setD({ ...d, slug: e.target.value })} />
          <Field label="Brand names (comma)" value={(d.brandNames ?? []).join(", ")} onChange={(e) => setD({ ...d, brandNames: e.target.value.split(",").map((x) => x.trim()).filter(Boolean) })} /><Field label="Drug class" value={d.drugClass} onChange={(e) => setD({ ...d, drugClass: e.target.value })} />
          <Field label="Dosage forms (comma)" value={(d.dosageForms ?? []).join(", ")} onChange={(e) => setD({ ...d, dosageForms: e.target.value.split(",").map((x) => x.trim()).filter(Boolean) })} /><Field label="Routes (comma)" value={(d.routes ?? []).join(", ")} onChange={(e) => setD({ ...d, routes: e.target.value.split(",").map((x) => x.trim()).filter(Boolean) })} />
          <Area label="Overview" className="sm:col-span-2" rows={2} value={d.overview} onChange={(e) => setD({ ...d, overview: e.target.value })} /><Area label="Dose & administration" className="sm:col-span-2" rows={3} value={d.dose} onChange={(e) => setD({ ...d, dose: e.target.value })} />
          {L.map((k) => <Area key={k} label={`${k} (one per line)`} rows={3} value={nl(d[k])} onChange={(e) => setD({ ...d, [k]: e.target.value.split("\n").filter(Boolean) })} />)}
          <Area label="Pregnancy & lactation" rows={3} value={d.pregnancy ?? ""} onChange={(e) => setD({ ...d, pregnancy: e.target.value })} /><Field label="Storage" value={d.storage ?? ""} onChange={(e) => setD({ ...d, storage: e.target.value })} />
          <Select label="Review status" value={d.verificationStatus} onChange={(e) => setD({ ...d, verificationStatus: e.target.value })} options={["verified", "pending-review", "under-review"]} />
          <div className="sm:col-span-2"><Button onClick={() => { const { _id, createdAt, updatedAt, reviewedBy, lastReviewed, isSample, ...rest } = d; void _id; void createdAt; void updatedAt; void reviewedBy; void lastReviewed; void isSample; save("/api/admin/drugs", { ...rest, references: (d.references ?? []).map((r: any) => ({ authors: r.authors ?? "", title: r.title ?? "", source: r.source ?? "", year: r.year })) }, () => { setD(null); drugs.reload(); }); }}>Save drug</Button></div>
        </div>}
      </Modal>
      <Modal open={!!fq} onClose={() => setFq(null)} title={fq?.id ? "Edit FAQ" : "Add FAQ"}>
        {fq && <div className="flex flex-col gap-3"><Field label="Question" value={fq.question} onChange={(e) => setFq({ ...fq, question: e.target.value })} /><Area label="Approved answer" value={fq.answer} onChange={(e) => setFq({ ...fq, answer: e.target.value })} /><Field label="Topic" value={fq.topic} onChange={(e) => setFq({ ...fq, topic: e.target.value })} /><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={fq.published} onChange={(e) => setFq({ ...fq, published: e.target.checked })} />Published</label><Button onClick={() => save("/api/admin/faqs", { id: fq.id, question: fq.question, answer: fq.answer, topic: fq.topic, published: fq.published }, () => { setFq(null); faqs.reload(); })}>Save FAQ</Button></div>}
      </Modal>
    </>
  );
}
