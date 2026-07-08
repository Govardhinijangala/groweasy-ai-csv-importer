import { parseCSVBuffer } from "../src/utils/csvParser";

describe("parseCSVBuffer", () => {
  it("parses a simple CSV buffer", async () => {
    const csv = `name,email,phone\nJohn Doe,john@example.com,9876543210\nJane Smith,jane@example.com,8765432109`;
    const buffer = Buffer.from(csv);
    const records = await parseCSVBuffer(buffer);

    expect(records).toHaveLength(2);
    expect(records[0].name).toBe("John Doe");
    expect(records[0].email).toBe("john@example.com");
  });

  it("trims whitespace from headers and values", async () => {
    const csv = `  name  ,  email  \n  Alice  ,  alice@example.com  `;
    const buffer = Buffer.from(csv);
    const records = await parseCSVBuffer(buffer);

    expect(records[0].name).toBe("Alice");
    expect(records[0].email).toBe("alice@example.com");
  });

  it("returns empty array for CSV with only headers", async () => {
    const csv = `name,email,phone\n`;
    const buffer = Buffer.from(csv);
    const records = await parseCSVBuffer(buffer);
    expect(records).toHaveLength(0);
  });

  it("handles CSV with special characters", async () => {
    const csv = `name,email,notes\n"Doe, John",john@example.com,"Some, notes here"`;
    const buffer = Buffer.from(csv);
    const records = await parseCSVBuffer(buffer);

    expect(records[0].name).toBe("Doe, John");
    expect(records[0].notes).toBe("Some, notes here");
  });
});
