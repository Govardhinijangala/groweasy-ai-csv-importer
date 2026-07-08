import { Router, Request, Response } from "express";
import multer from "multer";
import { parseCSVBuffer } from "../utils/csvParser";
import { processBatch } from "../services/aiService";
import { ImportResult, RawCSVRecord } from "../types";
import { logger } from "../utils/logger";

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === "text/csv" || file.originalname.endsWith(".csv")) {
      cb(null, true);
    } else {
      cb(new Error("Only CSV files are allowed"));
    }
  },
});

// POST /api/import — full import with AI processing
router.post("/", upload.single("file"), async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ error: "No CSV file uploaded" });
      return;
    }

    const rawRecords: RawCSVRecord[] = await parseCSVBuffer(req.file.buffer);

    if (rawRecords.length === 0) {
      res.status(400).json({ error: "CSV file is empty or has no valid rows" });
      return;
    }

    const batchSize = parseInt(process.env.BATCH_SIZE || "30", 10);
    const batches: RawCSVRecord[][] = [];
    for (let i = 0; i < rawRecords.length; i += batchSize) {
      batches.push(rawRecords.slice(i, i + batchSize));
    }

    logger.info(`Processing ${rawRecords.length} records in ${batches.length} batches`);

    const result: ImportResult = {
      total: rawRecords.length,
      successful: 0,
      skipped: 0,
      records: [],
      errors: [],
    };

    for (let i = 0; i < batches.length; i++) {
      logger.info(`Processing batch ${i + 1}/${batches.length}`);
      const batchResult = await processBatch(batches[i]);
      result.records.push(...batchResult.records);
      result.successful += batchResult.records.length;
      result.skipped += batchResult.skipped;
      result.errors.push(...batchResult.errors);
    }

    res.json(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    logger.error(`Import error: ${message}`);
    res.status(500).json({ error: message });
  }
});

// POST /api/import/preview — parse only, no AI
router.post("/preview", upload.single("file"), async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ error: "No CSV file uploaded" });
      return;
    }

    const records = await parseCSVBuffer(req.file.buffer);

    if (records.length === 0) {
      res.status(400).json({ error: "CSV file is empty" });
      return;
    }

    res.json({
      total: records.length,
      headers: Object.keys(records[0]),
      records,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Parse error";
    logger.error(`Preview error: ${message}`);
    res.status(500).json({ error: message });
  }
});

export default router;
