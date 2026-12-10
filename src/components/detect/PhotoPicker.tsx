import { useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { toast } from "sonner";
import { fileToDataUrl } from "@/lib/detect/photo";

export function PhotoPicker({
  value,
  onChange,
  label,
}: {
  value: string | null;
  onChange: (dataUrl: string | null) => void;
  label: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function pick(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    try {
      onChange(await fileToDataUrl(file));
    } catch {
      toast.error("That file could not be read as a photo.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        aria-label={label}
        className="sr-only"
        onChange={(e) => void pick(e.target.files?.[0])}
      />
      {value ? (
        <div className="relative overflow-hidden rounded-lg border border-border bg-background">
          <img src={value} alt="Selected item" className="max-h-64 w-full object-contain" />
          <button
            type="button"
            onClick={() => onChange(null)}
            aria-label="Remove photo"
            className="absolute right-2 top-2 rounded-md border border-border bg-background p-1.5 text-foreground hover:bg-accent"
          >
            <X className="size-4" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex h-40 w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-input bg-background text-muted-foreground transition-colors hover:border-primary hover:text-foreground"
        >
          <ImagePlus className="size-7" />
          <span className="text-sm font-medium">{busy ? "Preparing photo…" : "Tap to choose a photo"}</span>
        </button>
      )}
    </div>
  );
}
