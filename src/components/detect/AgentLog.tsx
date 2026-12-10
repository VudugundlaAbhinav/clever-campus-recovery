import { ArrowRight, ChevronRight, KeyRound } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AGENTS, type AgentLog as LogEntry } from "@/lib/detect/shared";
import { cn } from "@/lib/utils";
import { AGENT_STYLE, TimeText } from "./bits";
import { SampleButton, useSampleAnswerKey } from "./SampleButton";

export function AgentLog({ logs }: { logs: LogEntry[] }) {
  const answerKey = useSampleAnswerKey();
  const latest = logs[0];
  const activeAgent = latest ? (latest.handoff_to ?? latest.agent) : null;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
          <div>
            <CardTitle>Agent collaboration</CardTitle>
            <CardDescription>Three agents hand each case to the next. The highlighted agent holds the latest case.</CardDescription>
          </div>
          <SampleButton />
        </CardHeader>
        <CardContent>
          <ol className="grid items-stretch gap-3 md:grid-cols-[1fr_auto_1fr_auto_1fr]">
            {AGENTS.map((name, i) => {
              const style = AGENT_STYLE[name];
              if (!style) return null;
              const Icon = style.icon;
              const active = activeAgent === name;
              return [
                <li
                  key={name}
                  className={cn(
                    "rounded-xl border-2 p-4 transition-colors",
                    active ? cn(style.border, style.bg) : "border-border bg-background",
                  )}
                >
                  <div className={cn("flex items-center gap-2 font-semibold", style.text)}>
                    <Icon className="size-5 shrink-0" />
                    <span className="font-display">{name}</span>
                    {active && <span className="ml-auto size-2.5 animate-pulse rounded-full bg-current" aria-label="Active" />}
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{style.role}</p>
                  <p className="mt-3 font-mono text-xs text-muted-foreground">
                    {logs.filter((l) => l.agent === name).length} steps logged
                  </p>
                </li>,
                i < AGENTS.length - 1 && (
                  <li key={`${name}-arrow`} aria-hidden="true" className="hidden items-center text-muted-foreground md:flex">
                    <ArrowRight className="size-5" />
                  </li>
                ),
              ];
            })}
          </ol>
        </CardContent>
      </Card>

      {answerKey && (
        <Card className="border-primary">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <KeyRound className="size-4 text-primary" /> Tester's answer key for the sample items
            </CardTitle>
            <CardDescription>
              Shown only to you after loading samples, so you can pass (or deliberately fail) verification.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            {answerKey.map((entry) => (
              <div key={entry.item} className="rounded-md border border-border bg-background p-3 text-sm">
                <p className="font-semibold">{entry.item}</p>
                <ul className="mt-1 list-disc pl-5 text-muted-foreground">
                  {entry.answers.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Live log
            <span className="flex items-center gap-1.5 rounded-md border border-border px-2 py-0.5 font-mono text-xs font-normal text-success">
              <span className="size-2 animate-pulse rounded-full bg-success" /> LIVE
            </span>
          </CardTitle>
          <CardDescription>Newest step first. Hidden details never appear here.</CardDescription>
        </CardHeader>
        <CardContent>
          {logs.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No agent activity yet. Report an item or load the sample campus data to watch the agents work.
            </p>
          ) : (
            <ol className="space-y-3" data-testid="agent-log">
              {logs.map((entry) => {
                const style = AGENT_STYLE[entry.agent];
                const Icon = style?.icon;
                const target = entry.handoff_to ? AGENT_STYLE[entry.handoff_to] : undefined;
                return (
                  <li key={entry.id} className={cn("rounded-lg border-l-4 bg-muted px-4 py-3", style?.border)}>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className={cn("flex items-center gap-1.5 text-sm font-semibold", style?.text)}>
                        {Icon && <Icon className="size-4" />} {entry.agent}
                      </span>
                      <span className="font-mono text-xs text-muted-foreground">
                        <TimeText iso={entry.created_at} withSeconds />
                      </span>
                    </div>
                    <p className="mt-1 font-medium">{entry.action}</p>
                    {entry.detail && <p className="text-sm text-muted-foreground">{entry.detail}</p>}
                    {entry.handoff_to && (
                      <p className={cn("mt-2 inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold", target?.bg, target?.text)}>
                        Handoff <ChevronRight className="size-3.5" /> {entry.handoff_to}
                      </p>
                    )}
                  </li>
                );
              })}
            </ol>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
