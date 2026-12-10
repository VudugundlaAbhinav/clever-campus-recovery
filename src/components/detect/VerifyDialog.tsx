import { useEffect, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { KeyRound, Loader2, Lock, MessageSquareText, Send, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { openVerification, sendVerificationAnswer } from "@/lib/detect.functions";
import type { VerificationState } from "@/lib/detect/shared";
import { cn } from "@/lib/utils";

function Bubble({ from, children }: { from: "agent" | "you"; children: React.ReactNode }) {
  return (
    <div className={cn("flex", from === "you" ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
          from === "you"
            ? "rounded-br-sm bg-primary text-primary-foreground"
            : "rounded-bl-sm border border-agent-verify bg-agent-verify/15 text-foreground",
        )}
      >
        {children}
      </div>
    </div>
  );
}

export function VerifyDialog({ matchId, itemLabel, onClose }: { matchId: string; itemLabel: string; onClose: () => void }) {
  const [state, setState] = useState<VerificationState | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [pendingAnswer, setPendingAnswer] = useState<string | null>(null);
  // The questions and answers so far, kept on screen after the verdict replaces the live state.
  const [transcript, setTranscript] = useState<{ questions: string[]; answers: string[] }>({ questions: [], answers: [] });
  const endRef = useRef<HTMLDivElement>(null);
  const lastAnswer = useRef("");
  const queryClient = useQueryClient();

  const open = useServerFn(openVerification);
  const answer = useServerFn(sendVerificationAnswer);

  const openMutation = useMutation({
    mutationFn: open,
    onSuccess: (res) => {
      if (res.ok) {
        setFailed(null);
        setState(res.state);
      } else {
        setFailed(res.error);
      }
    },
    onError: () => setFailed("The verification chat could not be opened. Please try again."),
  });
  const answerMutation = useMutation({
    mutationFn: answer,
    onSuccess: (res) => {
      setPendingAnswer(null);
      if (res.ok && res.state.status !== "in_progress") {
        setTranscript((t) => ({ questions: t.questions, answers: [...t.answers, lastAnswer.current].slice(0, 2) }));
      }
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      setState(res.state);
      if (res.state.status === "claimed" && res.state.pin) {
        toast.success("New message from DetectAI", {
          description: `Recovery PIN ${res.state.pin} for your ${res.state.itemLabel}. Show it at the Campus Security Desk.`,
          duration: 10000,
        });
      }
    },
    onError: () => {
      setPendingAnswer(null);
      toast.error("Your answer could not be sent. Please try again.");
    },
  });

  const { mutate: start } = openMutation;
  useEffect(() => {
    start({ data: { matchId } });
  }, [start, matchId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [state, pendingAnswer]);

  const inProgress = state?.status === "in_progress" ? state : null;
  useEffect(() => {
    if (inProgress) setTranscript({ questions: inProgress.questions, answers: inProgress.answers });
  }, [inProgress]);
  const thinking = openMutation.isPending || answerMutation.isPending;

  function send() {
    const text = draft.trim();
    if (!text || thinking || !inProgress) return;
    setDraft("");
    setPendingAnswer(text);
    lastAnswer.current = text;
    answerMutation.mutate({ data: { matchId, answer: text } });
  }

  return (
    <Dialog open onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="flex max-h-[90vh] flex-col gap-0 p-0 sm:max-w-lg">
        <DialogHeader className="border-b border-border p-5 text-left">
          <DialogTitle className="flex items-center gap-2">
            <ShieldCheck className="size-5 text-agent-verify" /> Verification Agent
          </DialogTitle>
          <DialogDescription>Ownership check for the {itemLabel}</DialogDescription>
        </DialogHeader>

        <div className="min-h-64 flex-1 space-y-3 overflow-y-auto p-5" aria-live="polite">
          <Bubble from="agent">
            Hi! Before I release the {itemLabel}, I'll ask 2 questions about details only the real owner would know. A
            wrong answer locks this claim, so answer carefully.
          </Bubble>

          {transcript.questions.map((question, i) => (
            <div key={i} className="space-y-3">
              <Bubble from="agent">
                <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-agent-verify">
                  Question {i + 1} of 2
                </span>
                {question}
              </Bubble>
              {transcript.answers[i] !== undefined && <Bubble from="you">{transcript.answers[i]}</Bubble>}
            </div>
          ))}
          {pendingAnswer && <Bubble from="you">{pendingAnswer}</Bubble>}

          {thinking && (
            <Bubble from="agent">
              <span className="flex items-center gap-2 text-muted-foreground">
                <Loader2 className="size-4 animate-spin" /> {pendingAnswer ? "Checking your answer…" : "Opening the case file…"}
              </span>
            </Bubble>
          )}

          {failed && <Bubble from="agent">{failed}</Bubble>}

          {state?.status === "claimed" && state.pin && (
            <div className="space-y-3">
              <Bubble from="agent">Both answers match the hidden details. You're verified as the owner.</Bubble>
              <div className="rounded-xl border-2 border-success bg-success/10 p-5 text-center">
                <p className="flex items-center justify-center gap-2 text-sm font-semibold uppercase tracking-wider text-success">
                  <KeyRound className="size-4" /> Recovery PIN
                </p>
                <p data-testid="recovery-pin" className="mt-2 font-mono text-5xl font-semibold tracking-[0.3em] text-foreground">
                  {state.pin}
                </p>
                <p className="mt-2 text-sm text-muted-foreground">Save this now. It is shown only once.</p>
              </div>
              <div className="rounded-xl border border-border bg-background p-4">
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <MessageSquareText className="size-4 text-agent-match" /> SMS / Telegram · simulated
                </p>
                <p className="mt-2 text-sm">
                  <span className="font-semibold">DetectAI:</span> Your {state.itemLabel} is ready for pickup. Recovery PIN{" "}
                  <span className="font-mono font-semibold">{state.pin}</span>. Show it at the Campus Security Desk.
                </p>
              </div>
            </div>
          )}

          {state?.status === "claimed" && !state.pin && (
            <Bubble from="agent">This item has already been claimed. The Recovery PIN was shown once to the verified owner.</Bubble>
          )}

          {state?.status === "locked" && (
            <div className="space-y-3">
              <Bubble from="agent">Those answers don't match the item's hidden details.</Bubble>
              <div className="flex items-start gap-3 rounded-xl border-2 border-destructive bg-destructive/10 p-4">
                <Lock className="mt-0.5 size-5 shrink-0 text-destructive" />
                <div>
                  <p className="font-semibold text-destructive">Claim locked</p>
                  <p className="text-sm text-muted-foreground">
                    This claim can't be retried. Visit the Campus Security Desk with proof of ownership.
                  </p>
                </div>
              </div>
            </div>
          )}

          {state?.status === "closed" && <Bubble from="agent">This item was already returned to its verified owner.</Bubble>}
          <div ref={endRef} />
        </div>

        {inProgress ? (
          <form
            className="flex gap-2 border-t border-border p-4"
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <Input
              autoFocus
              aria-label="Your answer"
              placeholder="Type your answer…"
              maxLength={300}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              disabled={thinking}
            />
            <Button type="submit" disabled={thinking || draft.trim() === ""} aria-label="Send answer">
              <Send />
            </Button>
          </form>
        ) : (
          <div className="border-t border-border p-4">
            <Button variant="outline" className="w-full" onClick={onClose}>
              Close
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
