import { GatewayError, streamChatCompletion } from "@lovable.dev/ai-gateway";
import type { z } from "zod";

export type Part = { text: string } | { imageUrl: string };

/** Ask Gemini for a JSON object matching `schema`; the stream is read to its end on the server. */
export async function askJson<T>(opts: {
  system: string;
  parts: Part[];
  name: string;
  jsonSchema: Record<string, unknown>;
  parse: z.ZodType<T>;
}): Promise<T> {
  const stream = await streamChatCompletion({
    model: "google/gemini-3.8-flash",
    messages: [
      { role: "system", content: opts.system },
      {
        role: "user",
        content: opts.parts.map((p) =>
          "text" in p
            ? { type: "text" as const, text: p.text }
            : { type: "image_url" as const, image_url: { url: p.imageUrl } },
        ),
      },
    ],
    response_format: {
      type: "json_schema",
      json_schema: { name: opts.name, schema: opts.jsonSchema, strict: true },
    },
  });

  let text = "";
  for await (const event of stream) {
    if ("choices" in event) {
      const delta = event.choices[0]?.delta?.content;
      if (typeof delta === "string") text += delta;
    }
  }
  const cleaned = text.trim().replace(/^```(?:json)?/, "").replace(/```$/, "").trim();
  return opts.parse.parse(JSON.parse(cleaned));
}

export function friendlyAiError(error: unknown): string {
  console.error("[DetectAI]", error);
  if (error instanceof GatewayError) {
    if (error.httpStatus === 402) return "The AI agents are out of credits. Add credits and try again.";
    if (error.httpStatus === 429) return "The AI agents are busy right now. Please try again in a moment.";
    return "The AI agents could not finish this step. Please try again.";
  }
  return "Something went wrong while the agents were working. Please try again.";
}
