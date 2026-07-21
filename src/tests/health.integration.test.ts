import { describe, it, expect } from "vitest";
import { GET } from "@/app/api/v1/health/route";

describe("GET /api/v1/health", () => {
  it("returns ok status with a timestamp", async () => {
    const res = await GET();
    const json = await res.json();
    expect(res.status).toBe(200);
    expect(json.status).toBe("ok");
    expect(typeof json.timestamp).toBe("string");
    expect(new Date(json.timestamp).toString()).not.toBe("Invalid Date");
  });
});
