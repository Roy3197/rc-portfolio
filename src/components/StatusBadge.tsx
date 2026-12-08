import type { Project } from "@/data/site";

const DOT: Record<Project["status"], string> = {
  Live: "#28c840",
  Prototype: "#e0a23e",
  "Early access": "#7f8cf0",
  "Client preview": "#c9a227",
};

/** Small pill showing whether a project is live, a prototype, early access or a client preview. */
export default function StatusBadge({ status }: { status: Project["status"] }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.15em] text-muted">
      <span className="size-1.5 rounded-full" style={{ background: DOT[status] }} />
      {status}
    </span>
  );
}
