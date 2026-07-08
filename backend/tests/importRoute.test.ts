import request from "supertest";
import app from "../src/index";
import * as aiService from "../src/services/aiService";
import { BatchResult } from "../src/types";

jest.mock("../src/services/aiService");

const mockProcessBatch = aiService.processBatch as jest.MockedFunction<typeof aiService.processBatch>;

const sampleCSV = `name,email,phone,company
John Doe,john@example.com,9876543210,Acme Corp
Jane Smith,jane@example.com,8765432109,Beta LLC`;

const mockBatchResult: BatchResult = {
  records: [
    {
      created_at: "",
      name: "John Doe",
      email: "john@example.com",
      country_code: "91",
      mobile_without_country_code: "9876543210",
      company: "Acme Corp",
      city: "",
      state: "",
      country: "",
      lead_owner: "",
      crm_status: "GOOD_LEAD_FOLLOW_UP",
      crm_note: "",
      data_source: "",
      possession_time: "",
      description: "",
    },
  ],
  skipped: 1,
  errors: [],
};

describe("POST /api/import/preview", () => {
  it("returns parsed CSV records without AI", async () => {
    const res = await request(app)
      .post("/api/import/preview")
      .attach("file", Buffer.from(sampleCSV), {
        filename: "test.csv",
        contentType: "text/csv",
      });

    expect(res.status).toBe(200);
    expect(res.body.total).toBe(2);
    expect(res.body.headers).toContain("name");
    expect(res.body.records).toHaveLength(2);
  });

  it("returns 400 when no file is provided", async () => {
    const res = await request(app).post("/api/import/preview");
    expect(res.status).toBe(400);
  });
});

describe("POST /api/import", () => {
  beforeEach(() => {
    mockProcessBatch.mockResolvedValue(mockBatchResult);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("processes CSV and returns CRM records", async () => {
    const res = await request(app)
      .post("/api/import")
      .attach("file", Buffer.from(sampleCSV), {
        filename: "test.csv",
        contentType: "text/csv",
      });

    expect(res.status).toBe(200);
    expect(res.body.total).toBe(2);
    expect(res.body.successful).toBe(1);
    expect(res.body.skipped).toBe(1);
    expect(res.body.records).toHaveLength(1);
  });

  it("returns 400 when no file is provided", async () => {
    const res = await request(app).post("/api/import");
    expect(res.status).toBe(400);
  });
});

describe("GET /health", () => {
  it("returns healthy status", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
  });
});
