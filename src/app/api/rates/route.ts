import { NextRequest, NextResponse } from "next/server";
import type { RateRequest, RateResponse } from "@/lib/types/shipping";
import {
  getCarrierProvider,
  getAllActiveProviders,
} from "@/lib/carriers/factory";
import "@/mocks/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const rateRequest: RateRequest = body;

    if (!rateRequest.shipment) {
      return NextResponse.json(
        { error: "Missing shipment data" },
        { status: 400 },
      );
    }

    let providerIds = rateRequest.providerIds;
    if (!providerIds || providerIds.length === 0) {
      providerIds = getAllActiveProviders().map((p) => p.id);
    }

    const ratedShipmentResults = [];

    for (const providerId of providerIds) {
      try {
        const provider = getCarrierProvider(providerId);
        const response = await provider.getRates(rateRequest);
        ratedShipmentResults.push(...response.ratedShipments);
      } catch (error) {
        console.error(`Error fetching rates from ${providerId}:`, error);
      }
    }

    const finalResponse: RateResponse = {
      transactionReference: rateRequest.transactionReference,
      ratedShipments: ratedShipmentResults,
    };

    return NextResponse.json(finalResponse);
  } catch (error) {
    console.error("Rate request error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
