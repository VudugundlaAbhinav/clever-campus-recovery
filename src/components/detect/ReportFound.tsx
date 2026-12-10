import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Lock, MapPin, ScanEye } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { submitFoundItem } from "@/lib/detect.functions";
import { nowLocalInput } from "@/lib/detect/photo";
import type { FoundItem, Zone } from "@/lib/detect/shared";
import { Attr, TimeText } from "./bits";
import { PhotoPicker } from "./PhotoPicker";
import { ZoneSelect } from "./ZoneSelect";

type Result = { category: string; color: string; brand: string; description: string; matches: number };

export function ReportFound({ items }: { items: FoundItem[] }) {
  const [photo, setPhoto] = useState<string | null>(null);
  const [zone, setZone] = useState<Zone | "">("");
  const [when, setWhen] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  useEffect(() => setWhen(nowLocalInput()), []);

  const queryClient = useQueryClient();
  const submit = useServerFn(submitFoundItem);
  const mutation = useMutation({
    mutationFn: submit,
    onSuccess: (res) => {
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      setResult(res);
      setPhoto(null);
      toast.success(res.matches > 0 ? `Item catalogued. ${res.matches} possible owner match found.` : "Item catalogued and on watch.");
    },
    onError: () => toast.error("The report could not be sent. Check the details and try again."),
  });

  const ready = photo !== null && zone !== "" && when !== "";

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Report a found item</CardTitle>
          <CardDescription>The Vision Agent reads the photo and catalogues the item for you.</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            className="space-y-5"
            onSubmit={(e) => {
              e.preventDefault();
              if (zone === "" || photo === null || when === "") return;
              setResult(null);
              mutation.mutate({ data: { imageDataUrl: photo, zone, foundAt: new Date(when).toISOString() } });
            }}
          >
            <div className="space-y-2">
              <Label>Photo of the item</Label>
              <PhotoPicker value={photo} onChange={setPhoto} label="Photo of the found item" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="found-zone">Campus zone</Label>
                <ZoneSelect id="found-zone" value={zone} onChange={setZone} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="found-when">When was it found?</Label>
                <Input id="found-when" type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} />
              </div>
            </div>
            <Button type="submit" size="lg" className="w-full font-semibold" disabled={!ready || mutation.isPending}>
              {mutation.isPending ? <Loader2 className="animate-spin" /> : <ScanEye />}
              {mutation.isPending ? "Vision Agent is analysing…" : "Analyse & report item"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-6">
        {result && (
          <Card className="border-agent-vision">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-agent-vision">
                <ScanEye className="size-5" /> Vision Agent result
              </CardTitle>
              <CardDescription>{result.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <Attr label="Category" value={result.category} />
                <Attr label="Colour" value={result.color} />
                <Attr label="Brand" value={result.brand} />
              </div>
              <p className="flex items-center gap-2 rounded-md bg-muted px-3 py-2 text-sm">
                <Lock className="size-4 shrink-0 text-primary" />2 hidden visual details were sealed for owner verification.
              </p>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Found items on record</CardTitle>
            <CardDescription>Only public attributes are ever shown here.</CardDescription>
          </CardHeader>
          <CardContent>
            {items.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nothing reported yet.</p>
            ) : (
              <ul className="divide-y divide-border">
                {items.slice(0, 8).map((item) => (
                  <li key={item.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate font-medium">
                        {item.color} {item.brand !== "Unknown" ? `${item.brand} ` : ""}
                        {item.category}
                      </p>
                      <p className="flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
                        <MapPin className="size-3.5" /> {item.zone} · <TimeText iso={item.found_at} />
                      </p>
                    </div>
                    <span
                      className={
                        item.status === "claimed"
                          ? "rounded-md bg-success px-2 py-0.5 text-xs font-semibold text-primary-foreground"
                          : "rounded-md border border-border px-2 py-0.5 text-xs font-medium"
                      }
                    >
                      {item.status === "claimed" ? "Returned" : "Waiting"}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
