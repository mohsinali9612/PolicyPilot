import { useId, type ReactNode } from "react";

import { ApiError } from "../lib/api";

export function PageHead({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <header className="mb-10">
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      {children && <p className="lede">{children}</p>}
    </header>
  );
}

export function ErrorNotice({ error, onRetry, title = "That didn't work" }: { error: unknown; onRetry?: () => void; title?: string }) {
  const api = error instanceof ApiError ? error : null;
  return (
    <div role="alert" className="rounded-2xl border border-danger/40 bg-danger-bg p-5 text-danger">
      <h2 className="text-lg">{title}</h2>
      <p className="mt-1">{api?.message ?? "Something went wrong."}</p>
      {api?.correlationId && <p className="mt-1 font-mono text-xs">Reference {api.correlationId}</p>}
      {onRetry && <button type="button" className="btn-secondary mt-3" onClick={onRetry}>Try again</button>}
    </div>
  );
}

export function Loading({ label }: { label: string }) {
  return (
    <div role="status" className="card">
      <p>{label}</p>
      <div aria-hidden className="mt-4 space-y-3">
        <div className="h-3 w-2/3 animate-pulse rounded-full bg-pale" />
        <div className="h-3 w-1/2 animate-pulse rounded-full bg-pale" />
      </div>
    </div>
  );
}

export function Field({ label, hint, error, children }: {
  label: string; hint?: string; error?: string;
  children: (props: { id: string; "aria-invalid": boolean; "aria-describedby"?: string }) => ReactNode;
}) {
  const id = useId();
  const described = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ");
  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      {children({ id, "aria-invalid": !!error, "aria-describedby": described || undefined })}
      {hint && <p id={`${id}-hint`} className="hint">{hint}</p>}
      {error && <p id={`${id}-error`} className="error-text">{error}</p>}
    </div>
  );
}
