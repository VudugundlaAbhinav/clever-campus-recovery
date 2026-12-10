import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, MapPin, Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitLostItem } from "@/lib/detect.functions";
import { nowLocalInput } from "@/lib/detect/photo";
import type { LostItem, Zone } from "@/lib/detect/shared";
import { TimeText } from "./bits";
import { PhotoPicker } from "./PhotoPicker";
import { ZoneSelect } from "./ZoneSelect";

export function ReportLost({ items, onMatched }: { items: LostItem[]; onMatched: () => void }) {
  const [description, setDescription] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [zone, setZone] = useState<Zone | "">("");
  const [when, setWhen] = useState("");
  useEffect(() => setWhen(nowLocalInput()), []);

  const queryClient = useQueryClient();
  const submit = useServerFn(submitLostItem);
  const mutation = useMutation({
    mutationFn: submit,
    onSuccess: (res) => {
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      setDescription("");
      setPhoto(null);
      if (res.matches > 0) {
        toast.success(`${res.matches} possible match${res.matches === 1 ? "" : "es"} found.`);
        onMatched();
      } else {
        toast("No strong match yet. Your report stays on watch for new found items.");
      }
    },
    onError: () => toast.error("The report could not be sent. Check the details and try again."),
  });

  const ready = description.trim().length >= 5 && zone !== "" && when !== "";

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Report a lost item</CardTitle>
          <CardDescription>The Matching Detective compares your report against every found item.</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            className="space-y-5"
            onSubmit={(e) => {
              e.preventDefault();
              if (zone === "" || when === "" || description.trim().length < 5) return;
              mutation.mutate({
                data: {
                  description: description.trim(),
                  zone,
                  lostAt: new Date(when).toISOString(),
                  ...(photo ? { imageDataUrl: photo } : {}),
                },
              });
            }}
          >
            <div className="space-y-2">
              <Label htmlFor="lost-description">Describe the item</Label>
              <Textarea
                id="lost-description"
                rows={4}
                maxLength={1000}
                placeholder="e.g. Blue Milton steel water bottle, left on a table on the second floor"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Photo (optional)</Label>
              <PhotoPicker value={photo} onChange={setPhoto} label="Photo of the lost item" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="lost-zone">Campus zone</Label>
                <ZoneSelect id="lost-zone" value={zone} onChange={setZone} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lost-when">Approximate time lost</Label>
                <Input id="lost-when" type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} />
              </div>
            </div>
            <Button type="submit" size="lg" className="w-full font-semibold" disabled={!ready || mutation.isPending}>
              {mutation.isPending ? <Loader2 className="animate-spin" /> : <Search />}
              {mutation.isPending ? "Matching Detective is searching…" : "Find my item"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="self-start">
        <CardHeader>
          <CardTitle>Open lost reports</CardTitle>
          <CardDescription>Each report is re-checked whenever a new item is found.</CardDescription>
        </CardHeader>
        <CardContent>
          {items.length === 0 ? (
            <p className="text-sm text-muted-foreground">No lost reports yet.</p>
          ) : (
            <ul className="divide-y divide-border">
              {items.slice(0, 8).map((item) => (
                <li key={item.id} className="py-3">
                  <p className="line-clamp-2 font-medium">{item.description.split("\n")[0]}</p>
                  <p className="flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
                    <MapPin className="size-3.5" /> {item.zone} · <TimeText iso={item.lost_at} />
                  </p>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
