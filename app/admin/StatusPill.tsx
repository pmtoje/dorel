import { statusLabel } from "@/lib/orders";

export default function StatusPill({ status }: { status: string }) {
  return <span className={`pill s-${status}`}>{statusLabel(status)}</span>;
}
