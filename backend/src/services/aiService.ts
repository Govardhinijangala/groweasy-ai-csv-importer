import { GoogleGenAI } from "@google/genai";
import { BatchResult, RawCSVRecord } from "../types";
import { logger } from "../utils/logger";

const VALID_CRM_STATUSES = [
  "GOOD_LEAD_FOLLOW_UP",
  "DID_NOT_CONNECT",
  "BAD_LEAD",
  "SALE_DONE",
];

const VALID_DATA_SOURCES = [
  "leads_on_demand",
  "meridian_tower",
  "eden_park",
  "varah_swamy",
  "sarjapur_plots",
];

const CRM_FIELDS = [
  "created_at",
  "name",
  "email",
  "country_code",
  "mobile_without_country_code",
  "company",
  "city",
  "state",
  "country",
  "lead_owner",
  "crm_status",
  "crm_note",
  "data_source",
  "possession_time",
  "description",
];

function buildPrompt(records: RawCSVRecord[]): string {
  return `You are a CRM data mapping assistant. Map the following CSV records into CRM fields.

CRM Fields: ${CRM_FIELDS.join(", ")}

Rules:
1. Skip records that have NEITHER a valid email NOR a mobile number — do not include them in output.
2. If multiple emails exist in a record, use the first one as "email" and append the rest to "crm_note".
3. If multiple phone numbers exist, use the first as "mobile_without_country_code" and append the rest to "crm_note".
4. crm_status MUST be one of: ${VALID_CRM_STATUSES.join(", ")} — or leave blank if not determinable.
5. data_source MUST be one of: ${VALID_DATA_SOURCES.join(", ")} — or leave blank if not determinable.
6. created_at must be ISO 8601 format (e.g., "2024-01-15T00:00:00.000Z") or blank.
7. country_code should be just the dial code digits (e.g., "91" for India, "1" for US).
8. mobile_without_country_code should be digits only, no country code prefix.
9. Do NOT hallucinate values. Only use information present in the source record.
10. Preserve as much information as possible in relevant fields.
11. Return ONLY a valid JSON object with this structure:
{
  "results": [
    { ...crmFields },
    ...
  ],
  "skipped": <number of skipped records>
}

CSV Records (${records.length} records):
${JSON.stringify(records, null, 2)}

Return ONLY the JSON object, no markdown, no explanation.`;
}

async function callGemini(prompt: string, apiKey: string, retries = 3): Promise<string> {
  const ai = new GoogleGenAI({ apiKey });

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });
      return response.text ?? "";
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      logger.warn(`Gemini attempt ${attempt}/${retries} failed: ${message}`);
      if (attempt === retries) throw err;
      await new Promise((r) => setTimeout(r, 1000 * attempt));
    }
  }
  throw new Error("All Gemini retries exhausted");
}

function extractJSON(raw: string): string {
  const fenceMatch = raw.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenceMatch) return fenceMatch[1].trim();
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start !== -1 && end !== -1) return raw.slice(start, end + 1);
  return raw.trim();
}

export async function processBatch(
  records: RawCSVRecord[],
  maxRetries = 3
): Promise<BatchResult> {
  const apiKey = process.env.GEMINI_API_KEY || "";
  if (!apiKey) throw new Error("GEMINI_API_KEY is not configured");

  const prompt = buildPrompt(records);
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const rawResponse = await callGemini(prompt, apiKey, 1);
      const jsonStr = extractJSON(rawResponse);
      const parsed = JSON.parse(jsonStr);

      if (!Array.isArray(parsed.results)) {
        throw new Error("AI response missing 'results' array");
      }

      const validRecords = parsed.results.map((r: Record<string, unknown>) => ({
        created_at: String(r.created_at || ""),
        name: String(r.name || ""),
        email: String(r.email || ""),
        country_code: String(r.country_code || ""),
        mobile_without_country_code: String(r.mobile_without_country_code || ""),
        company: String(r.company || ""),
        city: String(r.city || ""),
        state: String(r.state || ""),
        country: String(r.country || ""),
        lead_owner: String(r.lead_owner || ""),
        crm_status: VALID_CRM_STATUSES.includes(String(r.crm_status))
          ? String(r.crm_status)
          : "",
        crm_note: String(r.crm_note || ""),
        data_source: VALID_DATA_SOURCES.includes(String(r.data_source))
          ? String(r.data_source)
          : "",
        possession_time: String(r.possession_time || ""),
        description: String(r.description || ""),
      }));

      return {
        records: validRecords,
        skipped: typeof parsed.skipped === "number" ? parsed.skipped : 0,
        errors: [],
      };
    } catch (err: unknown) {
      lastError = err instanceof Error ? err : new Error(String(err));
      logger.warn(`Batch attempt ${attempt}/${maxRetries} failed: ${lastError.message}`);
      if (attempt < maxRetries) {
        await new Promise((r) => setTimeout(r, 1500 * attempt));
      }
    }
  }

  logger.error(`Batch failed after ${maxRetries} attempts`);
  return {
    records: [],
    skipped: records.length,
    errors: [lastError?.message || "Unknown error"],
  };
}
