import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Database, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { loadSamples } from "@/lib/detect.functions";
import type { SampleAnswerKey } from "@/lib/detect/shared";

const KEY = ["sample-answer-key"] as const;

/** The answer key for the sample items, kept only in this browser session after loading samples. */
export function useSampleAnswerKey() {
  return useQuery<SampleAnswerKey | null>({ queryKey: KEY, queryFn: () => null, enabled: false, initialData: null }).data;
}

export function SampleButton({ variant = "outline" }: { variant?: "outline" | "default" }) {
  const queryClient = useQueryClient();
  const load = useServerFn(loadSamples);
  const mutation = useMutation({
    mutationFn: () => load(),
    onSuccess: (res) => {
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      queryClient.setQueryData(KEY, res.answerKey);
      toast.success(`Sample campus data loaded. ${res.matches} match${res.matches === 1 ? "" : "es"} ready to verify.`);
    },
    onError: () => toast.error("Sample data could not be loaded. Please try again."),
  });

  return (
    <Button variant={variant} onClick={() => mutation.mutate()} disabled={mutation.isPending} className="font-semibold">
      {mutation.isPending ? <Loader2 className="animate-spin" /> : <Database />}
      {mutation.isPending ? "Loading sample data…" : "Load Sample Campus Data"}
    </Button>
  );
}
