"use client";
import { useState, type ComponentProps } from "react";
import { AskForm } from "./AskForm";
import { PublicAsk } from "./PublicAsk";
import { Tabs } from "./Tabs";

export function AskFlows(p: ComponentProps<typeof AskForm>) {
  const [who, setWho] = useState<"public" | "pro">("public");
  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-5 text-center"><Tabs items={[{ value: "public", label: "For me or my family" }, { value: "pro", label: "I’m a health professional" }]} value={who} onChange={setWho} /></div>
      {who === "pro" ? <AskForm {...p} /> : (<>
        <p className="mb-4 rounded-2xl bg-[var(--bad-tint)] p-4 text-sm text-bad"><b>Is this an emergency?</b> Don’t wait for a reply here. Go to the nearest hospital now. {p.escalation}</p>
        {p.signedIn || p.allowGuest ? <PublicAsk name={p.defaults.name} email={p.defaults.email} /> : <p className="card p-6 text-center">Please <a href="/login" className="underline">sign in</a> to ask a question.</p>}
      </>)}
    </div>
  );
}
