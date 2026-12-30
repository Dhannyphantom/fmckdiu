"use client";
import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { PillSelect } from "./PillSelect";

type Common = { label: string; hint?: string; error?: string; className?: string };
export function Field({ label, hint, error, className = "", ...p }: Common & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div className={className}>
      <label className="label" htmlFor={id}>{label}{p.required && <span className="text-bad"> *</span>}</label>
      {p.type === "password" ? <Secret id={id} className="input" aria-invalid={!!error} aria-describedby={hint || error ? `${id}-d` : undefined} {...p} /> : <input id={id} className="input" aria-invalid={!!error} aria-describedby={hint || error ? `${id}-d` : undefined} {...p} />}
      {(hint || error) && <p id={`${id}-d`} className={`mt-1 text-xs ${error ? "text-bad" : "text-ink-3"}`}>{error ?? hint}</p>}
    </div>
  );
}
export function Area({ label, hint, error, className = "", ...p }: Common & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return (
    <div className={className}>
      <label className="label" htmlFor={id}>{label}{p.required && <span className="text-bad"> *</span>}</label>
      <textarea id={id} rows={4} className="input resize-y" aria-invalid={!!error} {...p} />
      {(hint || error) && <p className={`mt-1 text-xs ${error ? "text-bad" : "text-ink-3"}`}>{error ?? hint}</p>}
    </div>
  );
}
export function Select({ label, options, className = "", ...p }: { label: string; options: readonly string[] | { value: string; label: string }[]; className?: string } & React.SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId();
  return (
    <div className={className}>
      <label className="label" htmlFor={id}>{label}{p.required && <span className="text-bad"> *</span>}</label>
      <PillSelect id={id} label={label} value={String(p.value ?? "")} options={options} onChange={(v) => p.onChange?.({ target: { value: v } } as React.ChangeEvent<HTMLSelectElement>)} />
    </div>
  );
}

/** Password box with a capsule switch that shows or hides the text. */
function Secret({ className = "", ...p }: React.InputHTMLAttributes<HTMLInputElement>) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input {...p} type={show ? "text" : "password"} className={`${className} pr-24`} />
      <button type="button" onClick={() => setShow(!show)} aria-pressed={show} aria-label="Show password" className="absolute right-2 top-1/2 flex h-9 w-[76px] -translate-y-1/2 items-center overflow-hidden rounded-full border-2 border-[#04201a] text-[#04201a]">
        <span className={`grid h-full w-1/2 place-items-center bg-[#f5b931] transition-transform duration-300 ${show ? "translate-x-full" : ""}`}>{show ? <Eye size={16} /> : <EyeOff size={16} />}</span>
        <span className={`h-full w-1/2 bg-white transition-transform duration-300 ${show ? "-translate-x-full" : ""}`} />
      </button>
    </div>
  );
}
