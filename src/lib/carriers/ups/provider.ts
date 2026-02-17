import type { CarrierProvider } from "@/lib/types/carriers";
import type { RateRequest, RateResponse } from "@/lib/types/shipping";
import { getRedisClient } from "@/lib/redis";
import { getUPSAuthToken } from "./auth";
import { mapRequestToUPS, mapUPSResponseToRateResponse } from "./mapper";
import type { UPSRateResponse } from "./types";

const UPS_BASE_URL = process.env.UPS_BASE_URL || "https://wwwcie.ups.com";

export default class UPSProvider implements CarrierProvider {
  id = "ups" as const;
  name = "UPS";

  async getRates(request: RateRequest): Promise<RateResponse> {
    const redis = getRedisClient();

    let token: string;
    try {
      token = await getUPSAuthToken(redis);
    } catch (error) {
      console.error("Failed to obtain UPS authentication token", error);
      throw new Error("Authentication failed");
    }

    const upsRequest = mapRequestToUPS(request);

    try {
      const rateUrl = `${UPS_BASE_URL}/api/rating/v2409/Rate`;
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

      if (!response.ok) {
        throw new Error(`UPS rate API failed with status ${response.status}`);
      }

      const data: UPSRateResponse = await response.json();
      return mapUPSResponseToRateResponse(data, request.transactionReference);
    } catch (error) {
      console.error("Failed to fetch UPS rates:", error);
      throw error;
    }
  }
}
