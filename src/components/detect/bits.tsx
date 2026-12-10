import { useEffect, useState } from "react";
import { ScanEye, Search, ShieldCheck, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="14" className="fill-primary" />
      <circle cx="28" cy="28" r="13" fill="none" strokeWidth="6" className="stroke-primary-foreground" />
      <circle cx="28" cy="28" r="4" className="fill-primary-foreground" />
      <path d="M38 38l12 12" strokeWidth="7" strokeLinecap="round" className="stroke-primary-foreground" />
    </svg>
  );
}

/** Renders a timestamp in the visitor's own time zone after the page is interactive. */
export function TimeText({ iso, withSeconds = false }: { iso: string; withSeconds?: boolean }) {
  const [text, setText] = useState("");
  useEffect(() => {
    setText(
      new Date(iso).toLocaleString(undefined, {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
        ...(withSeconds ? { second: "2-digit" as const } : {}),
      }),
    );
  }, [iso, withSeconds]);
  return <time dateTime={iso}>{text}</time>;
}

export const AGENT_STYLE: Record<string, { icon: LucideIcon; text: string; bg: string; border: string; short: string; role: string }> = {
  "Vision Agent": {
    icon: ScanEye,
    text: "text-agent-vision",
    bg: "bg-agent-vision/15",
    border: "border-agent-vision",
    short: "Vision",
    role: "Reads photos, extracts attributes, seals hidden details",
  },
  "Matching Detective Agent": {
    icon: Search,
    text: "text-agent-match",
    bg: "bg-agent-match/15",
    border: "border-agent-match",
    short: "Matching Detective",
    role: "Compares traits, text, location and time",
  },
  "Verification Agent": {
    icon: ShieldCheck,
    text: "text-agent-verify",
    bg: "bg-agent-verify/15",
    border: "border-agent-verify",
    short: "Verification",
    role: "Questions the claimant, issues the Recovery PIN",
  },
};

export function ConfidenceBadge({ value }: { value: number }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-baseline gap-1 rounded-md px-2.5 py-1 font-mono text-sm font-semibold",
        value >= 75
          ? "bg-success text-primary-foreground"
          : value >= 55
            ? "bg-primary text-primary-foreground"
            : "bg-secondary text-foreground",
      )}
    >
      {value}%<span className="text-[10px] font-normal uppercase tracking-wide">match</span>
    </span>
  );
}

export function Attr({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-md border border-border bg-background px-3 py-2">
      <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="truncate font-medium">{value}</div>
    </div>
  );
}
