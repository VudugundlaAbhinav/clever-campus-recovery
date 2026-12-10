import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ZONES, isZone, type Zone } from "@/lib/detect/shared";

export function ZoneSelect({ id, value, onChange }: { id: string; value: Zone | ""; onChange: (zone: Zone) => void }) {
  return (
    <Select value={value} onValueChange={(v) => isZone(v) && onChange(v)}>
      <SelectTrigger id={id} className="w-full">
        <SelectValue placeholder="Select a campus zone" />
      </SelectTrigger>
      <SelectContent>
        {ZONES.map((zone) => (
          <SelectItem key={zone} value={zone}>
            {zone}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
