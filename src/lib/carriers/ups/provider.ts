import type { CarrierProvider } from "@/lib/types/carriers";
import type { RateRequest, RateResponse } from "@/lib/types/shipping";
import { getRedisClient } from "@/lib/redis";
import { getUPSAuthToken } from "./auth";
import { mapRequestToUPS, mapUPSResponseToRateResponse } from "./mapper";
import type { UPSRateResponse } from "./types";
import { UPSAPIError, parseUPSErrorResponse } from "@/lib/errors";
import { logExternalRequest } from "@/lib/logger";

const UPS_BASE_URL = process.env.UPS_BASE_URL || "https://wwwcie.ups.com";

export default class UPSProvider implements CarrierProvider {
  id = "ups" as const;
  name = "UPS";

  async getRates(request: RateRequest): Promise<RateResponse> {
    const redis = getRedisClient();
    const startTime = Date.now();
    const rateUrl = `${UPS_BASE_URL}/api/rating/v2409/Rate`;

    let token: string;
    try {
      token = await getUPSAuthToken(redis);
    } catch (error) {
      console.error("Failed to obtain UPS authentication token", error);
      throw new Error("Authentication failed");
    }

    const upsRequest = mapRequestToUPS(request);

    try {
      const response = await fetch(rateUrl, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          transId: request.transactionReference || "txn-" + Date.now(),
          transactionSrc: "testing",
        },
        body: JSON.stringify(upsRequest),
      });

      const duration = Date.now() - startTime;

      if (!response.ok) {
        const errorData = await response.json();
        const upsError = parseUPSErrorResponse(response.status, errorData);

        await logExternalRequest({
          timestamp: new Date(),
          provider: "UPS",
          method: "POST",
          url: rateUrl,
          status: response.status,
          error: `${upsError.code}: ${upsError.message}`,
          duration,
        });

        throw upsError;
      }

      const data: UPSRateResponse = await response.json();

      await logExternalRequest({
        timestamp: new Date(),
        provider: "UPS",
        method: "POST",
        url: rateUrl,
        status: response.status,
        duration,
      });

      return mapUPSResponseToRateResponse(data, request.transactionReference);
    } catch (error) {
      const duration = Date.now() - startTime;

      if (error instanceof UPSAPIError) {
        console.error(
          `UPS API Error (${error.statusCode}): ${error.code} - ${error.message}`,
        );
        throw error;
      }

      console.error("Failed to fetch UPS rates:", error);

      await logExternalRequest({
        timestamp: new Date(),
        provider: "UPS",
        method: "POST",
        url: rateUrl,
        error: error instanceof Error ? error.message : String(error),
        duration,
      });

      throw error;
    }
  }
}
