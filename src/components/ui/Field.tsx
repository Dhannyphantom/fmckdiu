"use client";
import { useId } from "react";
import { PillSelect } from "./PillSelect";

type Common = { label: string; hint?: string; error?: string; className?: string };
export function Field({ label, hint, error, className = "", ...p }: Common & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div className={className}>
      <label className="label" htmlFor={id}>{label}{p.required && <span className="text-bad"> *</span>}</label>
      <input id={id} className="input" aria-invalid={!!error} aria-describedby={hint || error ? `${id}-d` : undefined} {...p} />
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
