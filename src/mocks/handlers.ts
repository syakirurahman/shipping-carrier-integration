import { http, HttpResponse } from "msw";
import type {
  UPSRateResponse,
  UPSAuthToken,
  UPSRateRequest,
} from "@/lib/carriers/ups/types";

const UPS_BASE_URL = process.env.UPS_BASE_URL || "https://wwwcie.ups.com";
const UPS_AUTH_URL = `${UPS_BASE_URL}/security/v1/oauth/token`;
const UPS_RATE_URL = `${UPS_BASE_URL}/api/rating/v2409/Rate`;

export const upsHandlers = [
  http.post(UPS_AUTH_URL, async ({ request }) => {
    const auth = request.headers.get("Authorization");
    if (!auth?.startsWith("Basic ")) {
      return HttpResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const tokenResponse: UPSAuthToken = {
      token_type: "Bearer",
      issued_at: new Date().toISOString(),
      client_id: "test-client-id",
      access_token: "mock-ups-access-token-" + Date.now(),
      scope: "shipping",
      expires_in: 3600,
      refresh_count: "0",
      status: "ok",
    };

    return HttpResponse.json(tokenResponse, { status: 200 });
  }),

  http.post(UPS_RATE_URL, async ({ request }) => {
    const auth = request.headers.get("Authorization");
    if (!auth?.startsWith("Bearer ")) {
      return HttpResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json()) as UPSRateRequest;

    const mockResponse: UPSRateResponse = {
      RateResponse: {
        Response: {
          ResponseStatus: {
            Code: "1",
            Description: "Success",
          },
          AlertDetail: [
            {
              Code: "100",
              Description: "Mock alert detail",
              ElementLevelInformation: {
                Level: "Shipment",
                ElementIdentifier: [{ Code: null, Value: null }],
              },
            },
          ],
          TransactionReference: {
            CustomerContext:
              body.RateRequest?.Request?.TransactionReference
                ?.CustomerContext || "ShippingRateRequest",
          },
        },
        RatedShipment: [
          {
            Disclaimer: [],
            Service: {
              Code: body.RateRequest?.Shipment?.Service?.Code || "03",
              Description:
                body.RateRequest?.Shipment?.Service?.Description || "Ground",
            },
            RateChart: "default",
            Zone: "1",
            RatedShipmentAlert: [
              { Code: "200", Description: "Mock rated shipment alert" },
            ],
            BillableWeightCalculationMethod: "Standard",
            RatingMethod: "List",
            BillingWeight: {
              UnitOfMeasurement: {
                Code: "LBS",
                Description: "Pounds",
              },
              Weight:
                body.RateRequest?.Shipment?.Package?.PackageWeight?.Weight ||
                "1",
            },
            TransportationCharges: {
              CurrencyCode: "USD",
              MonetaryValue: "25.50",
            },
            BaseServiceCharge: {
              CurrencyCode: "USD",
              MonetaryValue: "25.50",
            },
            ServiceOptionsCharges: {
              CurrencyCode: "USD",
              MonetaryValue: "0.00",
            },
            TaxCharges: [{ Type: "GST", MonetaryValue: "0.00" }],
            TotalChargesWithTaxes: {
              CurrencyCode: "USD",
              MonetaryValue: "25.50",
            },
            NegotiatedRateCharges: {
              TotalCharge: { CurrencyCode: "USD", MonetaryValue: "25.50" },
              TotalChargesWithTaxes: {
                CurrencyCode: "USD",
                MonetaryValue: "25.50",
              },
            },
            FRSShipmentData: {},
            TotalCharges: {
              CurrencyCode: "USD",
              MonetaryValue: "25.50",
            },
            TimeInTransit: {
              PickupDate: new Date().toISOString().split("T")[0],
              ServiceSummary: {
                Service: {
                  Description: "Ground",
                },
                EstimatedArrival: {
                  Arrival: {
                    Date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)
                      .toISOString()
                      .split("T")[0],
                  },
                  BusinessDaysInTransit: "3",
                },
              },
            },
            GuaranteedDelivery: {
              BusinessDaysInTransit: "3",
              ScheduledDeliveryDate: new Date(
                Date.now() + 3 * 24 * 60 * 60 * 1000,
              )
                .toISOString()
                .split("T")[0],
            },
            RoarRatedIndicator: "N",
          },
        ],
      },
    };

    return HttpResponse.json(mockResponse, { status: 200 });
  }),
];
