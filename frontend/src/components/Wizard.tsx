import { useEffect, useRef, useState, type ReactNode } from "react";
import type { FieldValues, Path, UseFormReturn } from "react-hook-form";

import { ErrorNotice } from "./ui";

export interface Step<T extends FieldValues> {
  title: string;
  fields: Path<T>[];
  content: ReactNode;
  review: [label: string, value: string][];
}

/** Input steps followed by a review step, then a separate submitting state. */
export function Wizard<T extends FieldValues>({ form, steps, submitLabel, processingLabel, note, onSubmit }: {
  form: UseFormReturn<T>; steps: Step<T>[]; submitLabel: string; processingLabel: string; note: string;
  onSubmit: (values: T) => Promise<void>;
}) {
  const [index, setIndex] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const inFlight = useRef(false);
  const total = steps.length + 1;
  const step = steps[index];
  const title = step?.title ?? "Review & Confirm";

  useEffect(() => {
    if (moved.current) heading.current?.focus();
  }, [index]);

  function go(next: number) {
    moved.current = true;
    setError(null);
    setIndex(next);
  }

  async function next() {
    if (step && (await form.trigger(step.fields, { shouldFocus: true }))) go(index + 1);
  }

  const submit = form.handleSubmit(async (values) => {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError(null);
    try {
      await onSubmit(values);
    } catch (e) {
      setError(e); // input is kept; nothing is retried automatically
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  });

  if (busy) return <p role="status" className="feature text-lg">{processingLabel}</p>;

  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); void (step ? next() : submit()); }}>
      <div aria-hidden className="mb-4 flex gap-2">
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= index ? "bg-sage" : "bg-line"}`} />
        ))}
      </div>
      <h2 ref={heading} tabIndex={-1} className="mb-5">
        <span className="block font-mono text-sm font-medium text-moss">Step {index + 1} of {total}</span>
        {title}
      </h2>

      <div className="feature space-y-6">
        {step ? step.content : (
          <>
            {steps.map((s, i) => (
              <section key={s.title} className="border-b border-line pb-4">
                <div className="flex items-center justify-between gap-3">
                  <h3>{s.title}</h3>
                  <button type="button" className="btn-quiet" onClick={() => go(i)}>Edit<span className="sr-only"> {s.title}</span></button>
                </div>
                <dl className="mt-2 space-y-2">
                  {s.review.map(([label, value]) => (
                    <div key={label} className="flex flex-wrap justify-between gap-x-4">
                      <dt className="text-moss">{label}</dt>
                      <dd className="font-medium tabular-nums">{value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}
            <p className="text-sm text-moss">{note}</p>
          </>
        )}
      </div>

      {error != null && <div className="mt-5"><ErrorNotice error={error} title="The assessment could not be completed" /></div>}

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        {index > 0 ? <button type="button" className="btn-secondary" onClick={() => go(index - 1)}>Back</button> : <span />}
        {/* Distinct keys stop a click on "Continue" from also submitting the review step. */}
        <button key={step ? "next" : "submit"} type="submit" className="btn-primary">{step ? "Continue" : submitLabel}</button>
      </div>
    </form>
  );
}
