import { mockServer } from "@/mocks/server";
import { beforeAll, afterEach, afterAll, vi } from "vitest";

// Mock Node.js fetch globally for tests
global.fetch = vi.fn();

// Mock environment variables
process.env.UPS_BASE_URL = "https://wwwcie.ups.com";
process.env.UPS_CLIENT_ID = "test-client-id";
process.env.UPS_CLIENT_SECRET = "test-client-secret";
process.env.UPS_MERCHANT_ID = "test-merchant-id";
process.env.REDIS_URL = "redis://localhost:6379";

// Setup MSW
beforeAll(() => {
  mockServer.listen({ onUnhandledRequest: "warn" });
});

afterEach(() => {
  mockServer.resetHandlers();
});

afterAll(() => {
  mockServer.close();
});
