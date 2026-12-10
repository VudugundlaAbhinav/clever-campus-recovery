import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { ZONES } from "./detect/shared";
import {
  answerVerification,
  fetchDashboard,
  loadSampleData,
  reportFoundItem,
  reportLostItem,
  startVerification,
} from "./detect/agents.server";

// Photos arrive as a downsized data URL; ~4 MB of base64 is the ceiling.
const photo = z
  .string()
  .max(4_000_000)
  .regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/);
const zone = z.enum(ZONES);
const when = z.iso.datetime();

export const getDashboard = createServerFn({ method: "GET" }).handler(() => fetchDashboard());

export const submitFoundItem = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ imageDataUrl: photo, zone, foundAt: when }).parse(d))
  .handler(({ data }) => reportFoundItem(data));

export const submitLostItem = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        description: z.string().trim().min(5).max(1000),
        imageDataUrl: photo.optional(),
        zone,
        lostAt: when,
      })
      .parse(d),
  )
  .handler(({ data }) => reportLostItem(data));

export const openVerification = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ matchId: z.uuid() }).parse(d))
  .handler(({ data }) => startVerification(data.matchId));

export const sendVerificationAnswer = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ matchId: z.uuid(), answer: z.string().trim().min(1).max(300) }).parse(d))
  .handler(({ data }) => answerVerification(data.matchId, data.answer));

export const loadSamples = createServerFn({ method: "POST" }).handler(() => loadSampleData());
