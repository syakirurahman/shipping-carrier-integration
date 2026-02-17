import type { CarrierProvider } from "@/lib/types/carriers";
import type { RateRequest, RateResponse } from "@/lib/types/shipping";

export default class FedExProvider implements CarrierProvider {
  id = "fedex" as const;
  name = "FedEx";

  async getRates(request: RateRequest): Promise<RateResponse> {
    throw new Error("FedEx provider not yet implemented");
  }
}
