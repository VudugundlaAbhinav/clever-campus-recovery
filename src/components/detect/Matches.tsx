import { useState } from "react";
import { ArrowDown, CheckCircle2, Clock, Lock, MapPin, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Dashboard } from "@/lib/detect/shared";
import { ConfidenceBadge } from "./bits";
import { SampleButton } from "./SampleButton";
import { VerifyDialog } from "./VerifyDialog";

export function Matches({ data }: { data: Dashboard }) {
  const [active, setActive] = useState<{ matchId: string; itemLabel: string } | null>(null);

  const rows = data.matches.flatMap((match) => {
    const lost = data.lost.find((l) => l.id === match.lost_item_id);
    const found = data.found.find((f) => f.id === match.found_item_id);
    return lost && found ? [{ match, lost, found }] : [];
  });

  if (rows.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-4 py-16 text-center">
          <ShieldCheck className="size-10 text-primary" />
          <div>
            <h2 className="text-xl font-semibold">No matches yet</h2>
            <p className="mt-1 max-w-md text-muted-foreground">
              Matches appear here as soon as a lost report lines up with a found item. Load sample data to try it now.
            </p>
          </div>
          <SampleButton variant="default" />
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <ul className="grid gap-4 xl:grid-cols-2">
        {rows.map(({ match, lost, found }) => {
          const itemLabel = [found.color, found.brand !== "Unknown" ? found.brand : "", found.category].filter(Boolean).join(" ");
          return (
            <li key={match.id}>
              <Card className="h-full">
                <CardContent className="flex h-full flex-col gap-4 p-5">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Lost report</p>
                      <p className="line-clamp-2 font-medium">{lost.description.split("\n")[0]}</p>
                    </div>
                    <ConfidenceBadge value={match.confidence} />
                  </div>

                  <div className="flex items-center gap-2 text-muted-foreground">
                    <ArrowDown className="size-4 shrink-0" />
                    <div className="h-px flex-1 bg-border" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Found item</p>
                    <p className="truncate text-lg font-semibold">{itemLabel}</p>
                  </div>

                  <p className="rounded-md bg-muted px-3 py-2 text-sm leading-relaxed">
                    <span className="font-semibold text-agent-match">Detective's reasoning: </span>
                    {match.reasoning}
                  </p>

                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                    {match.location_note && (
                      <span className="flex items-center gap-1.5">
                        <MapPin className="size-4 shrink-0" /> {match.location_note}
                      </span>
                    )}
                    <span className="flex items-center gap-1.5">
                      <Clock className="size-4 shrink-0" /> {match.time_note}
                    </span>
                  </div>

                  <div className="mt-auto pt-1">
                    {match.status === "open" && (
                      <Button className="w-full font-semibold" onClick={() => setActive({ matchId: match.id, itemLabel })}>
                        <ShieldCheck /> Verify &amp; Claim
                      </Button>
                    )}
                    {match.status === "claimed" && (
                      <p className="flex items-center justify-center gap-2 rounded-md bg-success px-3 py-2 text-sm font-semibold text-primary-foreground">
                        <CheckCircle2 className="size-4" /> Verified · Recovery PIN issued
                      </p>
                    )}
                    {match.status === "locked" && (
                      <p className="flex items-center justify-center gap-2 rounded-md border-2 border-destructive px-3 py-2 text-sm font-semibold text-destructive">
                        <Lock className="size-4" /> Claim locked after failed verification
                      </p>
                    )}
                    {match.status === "closed" && (
                      <p className="rounded-md border border-border px-3 py-2 text-center text-sm text-muted-foreground">
                        Item returned to another verified owner
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </li>
          );
        })}
      </ul>
      {active && <VerifyDialog key={active.matchId} {...active} onClose={() => setActive(null)} />}
    </>
  );
}
