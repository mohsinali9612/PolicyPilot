import { useMutation, useQuery } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";

import { ErrorNotice, Field, Loading } from "../components/ui";
import { api, type Tool, type ToolList, type ToolResult } from "../lib/api";
import { buildArguments, kindOf } from "../lib/schema";

type Pane = "tools" | "configure" | "output";

export function McpLab() {
  const [filter, setFilter] = useState("");
  const [name, setName] = useState("");
  const [pane, setPane] = useState<Pane>("tools");
  const [input, setInput] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);
  const list = useQuery({ queryKey: ["mcp-tools"], queryFn: ({ signal }) => api<ToolList>("/developer/mcp/tools", undefined, signal) });
  const run = useMutation({
    mutationFn: ({ tool, args }: { tool: string; args: object }) =>
      api<ToolResult>(`/developer/mcp/tools/${tool}/execute`, { arguments: args }),
    gcTime: 0, // no output history
  });

  const tool = list.data?.tools.find((t) => t.name === name);
  const props = tool?.input_schema.properties ?? {};
  const required = tool?.input_schema.required ?? [];
  const unsupported = Object.entries(props).filter(([, p]) => !kindOf(p)).map(([n]) => n);

  function select(t: Tool) {
    setName(t.name);
    setInput({});
    setErrors({});
    run.reset();
    setPane("configure");
  }

  function execute(event: FormEvent) {
    event.preventDefault();
    if (run.isPending || !tool) return;
    const built = buildArguments(props, required, input);
    setErrors(built.errors);
    if (Object.keys(built.errors).length) return;
    setCopied(false);
    run.mutate({ tool: tool.name, args: built.args });
    setPane("output");
  }

  const raw = run.data ? JSON.stringify(run.data.structured ?? run.data.text, null, 2) : "";
  const show = (p: Pane) => `${pane === p ? "block" : "hidden"} lg:block card min-w-0 lg:max-h-[70vh] lg:overflow-auto`;

  return (
    <div className="page-wide">
      <p className="eyebrow">DEVELOPER LAB</p>
      <h1>MCP Workbench</h1>
      <p className="lede">Run reviewed, read-only tools on Pricemend's MCP server. Calls go through the PolicyPilot backend.</p>

      <div className="my-5" role="status">
        {list.isFetching ? "Connecting and discovering tools…"
          : list.data ? `Connected. ${list.data.discovered_count} tools discovered, ${list.data.tools.length} approved, ${list.data.excluded_count} excluded.`
          : "Not connected."}
      </div>
      {list.isError && <ErrorNotice error={list.error} onRetry={() => void list.refetch()} title="MCP server unavailable" />}
      {list.isPending && <Loading label="Loading tools…" />}

      {list.data && (
        <>
          <nav aria-label="Workbench sections" className="mb-4 flex gap-2 lg:hidden">
            {(["tools", "configure", "output"] as Pane[]).map((p) => (
              <button key={p} type="button" aria-current={pane === p} className={pane === p ? "btn-primary min-w-0 flex-1 px-2 capitalize" : "btn-secondary min-w-0 flex-1 px-2 capitalize"} onClick={() => setPane(p)}>{p}</button>
            ))}
          </nav>
          <div className="grid gap-4 lg:grid-cols-[260px_1fr_1fr]">
            <section aria-label="Tools" className={show("tools")}>
              <h2 className="mb-3 text-lg">Tools</h2>
              <Field label="Filter tools">{(p) => <input {...p} type="search" className="input" value={filter} onChange={(e) => setFilter(e.target.value)} />}</Field>
              {list.data.tools.length === 0 && <p className="hint">No approved tools were offered by the server.</p>}
              <ul className="mt-3 space-y-1">
                {list.data.tools.filter((t) => t.name.includes(filter.trim().toLowerCase())).map((t) => (
                  <li key={t.name}>
                    <button type="button" aria-pressed={t.name === name} onClick={() => select(t)}
                      className={`min-h-11 w-full cursor-pointer rounded-xl px-3 text-left font-mono text-sm ${t.name === name ? "bg-sage text-white" : "hover:bg-pale"}`}>
                      {t.name}{!t.available && " (disabled)"}
                    </button>
                  </li>
                ))}
              </ul>
            </section>

            <section aria-label="Configuration" className={show("configure")}>
              {!tool ? <p className="text-moss">Select a tool to configure it.</p> : (
                <form noValidate onSubmit={execute} className="space-y-4">
                  <h2 className="text-lg">{tool.title}</h2>
                  <p className="text-sm whitespace-pre-line text-moss">{tool.description}</p>
                  {!tool.available ? <p role="alert" className="error-text">The server's schema no longer matches the reviewed one, so this tool is disabled.</p>
                    : unsupported.length > 0 ? <p role="alert" className="error-text">This form can't represent: {unsupported.join(", ")}.</p> : (
                    <>
                      {Object.entries(props).map(([key, prop]) => (
                        <Field key={key} label={`${key}${required.includes(key) ? " (required)" : ""}`} hint={prop.description} error={errors[key]}>
                          {(p) => kindOf(prop) === "boolean" ? (
                            <select {...p} className="input" value={input[key] ?? ""} onChange={(e) => setInput({ ...input, [key]: e.target.value })}>
                              <option value="">Server default</option><option value="true">true</option><option value="false">false</option>
                            </select>
                          ) : (
                            <input {...p} className="input font-mono text-sm" autoComplete="off" maxLength={500} value={input[key] ?? ""} onChange={(e) => setInput({ ...input, [key]: e.target.value })} />
                          )}
                        </Field>
                      ))}
                      <button className="btn-primary w-full" disabled={run.isPending}>{run.isPending ? "Running…" : "Execute"}</button>
                    </>
                  )}
                </form>
              )}
            </section>

            <section aria-label="Output" className={show("output")}>
              <h2 className="mb-3 text-lg">Output</h2>
              <div aria-live="polite">
                {run.isPending && <p>Running the tool…</p>}
                {run.isError && <ErrorNotice error={run.error} title="Execution failed" />}
                {run.isIdle && <p className="text-moss">Nothing has run yet.</p>}
                {run.data && (
                  <>
                    <p className="text-sm">{run.data.is_error ? "The tool returned an error." : "Call completed."} {run.data.duration_ms} ms. A completed call is not a policy verdict.</p>
                    <div className="my-3 flex gap-2">
                      <button type="button" className="btn-secondary" onClick={() => void navigator.clipboard.writeText(raw).then(() => setCopied(true))}>{copied ? "Copied" : "Copy JSON"}</button>
                      <button type="button" className="btn-quiet" onClick={() => run.reset()}>Clear output</button>
                    </div>
                    <pre tabIndex={0} aria-label="Raw JSON" className="overflow-auto rounded-xl bg-deep p-4 font-mono text-xs whitespace-pre-wrap text-chalk">{raw || "(empty)"}</pre>
                  </>
                )}
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
