import { setupServer } from "msw/node";
import { upsHandlers } from "./handlers";

export const mockServer = setupServer(...upsHandlers);

if (process.env.NODE_ENV === "development") {
  mockServer.listen({ onUnhandledRequest: "warn" });
}
