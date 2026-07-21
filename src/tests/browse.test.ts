import { describe, it, expect } from "vitest";
import { browseUrl } from "@/lib/browse";

describe("browseUrl", () => {
  it("rejects invalid URLs", async () => {
    await expect(browseUrl("not-a-url")).rejects.toThrow(/valid URL/i);
  });

  it("rejects non-http(s) protocols", async () => {
    await expect(browseUrl("ftp://example.com/file")).rejects.toThrow(/http\/https/i);
  });

  it("blocks localhost", async () => {
    await expect(browseUrl("http://localhost:3000/secret")).rejects.toThrow(/internal|private/i);
  });

  it("blocks private IP ranges", async () => {
    await expect(browseUrl("http://192.168.1.1/admin")).rejects.toThrow(/internal|private/i);
    await expect(browseUrl("http://10.0.0.5/")).rejects.toThrow(/internal|private/i);
    await expect(browseUrl("http://169.254.169.254/latest/meta-data")).rejects.toThrow(/internal|private/i);
  });
});
