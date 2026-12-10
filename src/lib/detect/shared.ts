// Client-safe constants, types and pure rules shared by the UI and the server agents.

export const ZONES = ["Library", "Canteen", "Academic Block", "Hostel", "Main Gate"] as const;
export type Zone = (typeof ZONES)[number];

export function isZone(value: string): value is Zone {
  return (ZONES as readonly string[]).includes(value);
}

// Walking links between campus zones; hops between zones measure location proximity.
const LINKS: Record<Zone, readonly Zone[]> = {
  "Main Gate": ["Academic Block"],
  "Academic Block": ["Main Gate", "Library", "Canteen"],
  Library: ["Academic Block", "Canteen"],
  Canteen: ["Academic Block", "Library", "Hostel"],
  Hostel: ["Canteen"],
};

export function zoneHops(a: Zone, b: Zone): number {
  if (a === b) return 0;
  const seen = new Set<Zone>([a]);
  let frontier: Zone[] = [a];
  let hops = 0;
  while (frontier.length > 0) {
    hops += 1;
    const next: Zone[] = [];
    for (const zone of frontier) {
      for (const neighbour of LINKS[zone]) {
        if (neighbour === b) return hops;
        if (!seen.has(neighbour)) {
          seen.add(neighbour);
          next.push(neighbour);
        }
      }
    }
    frontier = next;
  }
  return hops;
}

export function locationNote(lost: Zone, found: Zone): string {
  const hops = zoneHops(lost, found);
  if (hops === 0) return `Same zone (${found})`;
  if (hops === 1) return `Neighbouring zones (${lost} → ${found})`;
  return `${hops} zones apart (${lost} → ${found})`;
}

/** Hours from the time the item was lost to the time it was found; negative = found earlier. */
export function hoursFromLostToFound(lostAt: string, foundAt: string): number {
  return (new Date(foundAt).getTime() - new Date(lostAt).getTime()) / 3_600_000;
}

export function timeNote(lostAt: string, foundAt: string): string {
  const hours = hoursFromLostToFound(lostAt, foundAt);
  const abs = Math.abs(hours);
  const span = abs < 1 ? `${Math.round(abs * 60)} min` : abs < 48 ? `${abs.toFixed(1)} h` : `${Math.round(abs / 24)} days`;
  return hours >= 0 ? `Found ${span} after it was lost` : `Found ${span} before the reported loss time`;
}

/** A claim is verified only when every hidden-detail question was answered correctly. */
export function verificationPassed(correct: readonly boolean[]): boolean {
  return correct.length === 2 && correct.every(Boolean);
}

export function generatePin(): string {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return String((buf[0] ?? 0) % 10000).padStart(4, "0");
}

export const AGENTS = ["Vision Agent", "Matching Detective Agent", "Verification Agent"] as const;
export type AgentName = (typeof AGENTS)[number];

export type FoundItem = {
  id: string;
  created_at: string;
  zone: string;
  found_at: string;
  category: string;
  color: string;
  brand: string;
  description: string;
  status: string;
  is_sample: boolean;
};

export type LostItem = {
  id: string;
  created_at: string;
  description: string;
  zone: string;
  lost_at: string;
  category: string | null;
  color: string | null;
  brand: string | null;
  is_sample: boolean;
};

export type Match = {
  id: string;
  created_at: string;
  lost_item_id: string;
  found_item_id: string;
  confidence: number;
  reasoning: string;
  location_note: string;
  time_note: string;
  status: string;
};

export type AgentLog = {
  id: number;
  created_at: string;
  agent: string;
  handoff_to: string | null;
  action: string;
  detail: string;
};

export type Dashboard = {
  found: FoundItem[];
  lost: LostItem[];
  matches: Match[];
  logs: AgentLog[];
};

export type ActionResult<T> = ({ ok: true } & T) | { ok: false; error: string };

export type VerificationState =
  | { status: "in_progress"; questions: string[]; answers: string[] }
  | { status: "claimed"; pin: string | null; itemLabel: string }
  | { status: "locked" }
  | { status: "closed" };

export type SampleAnswerKey = { item: string; answers: string[] }[];
