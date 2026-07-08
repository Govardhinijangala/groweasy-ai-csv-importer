import csv from "csv-parser";
import { Readable } from "stream";
import { RawCSVRecord } from "../types";

export async function parseCSVBuffer(buffer: Buffer): Promise<RawCSVRecord[]> {
  return new Promise((resolve, reject) => {
    const records: RawCSVRecord[] = [];
    const stream = Readable.from(buffer);

    stream
      .pipe(
        csv({
          mapHeaders: ({ header }) => header.trim(),
          mapValues: ({ value }) => (typeof value === "string" ? value.trim() : value),
        })
      )
      .on("data", (data: RawCSVRecord) => records.push(data))
      .on("end", () => resolve(records))
      .on("error", (err) => reject(new Error(`CSV parsing failed: ${err.message}`)));
  });
}
