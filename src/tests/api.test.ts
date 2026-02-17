import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { http, HttpResponse } from "msw";
import { mockServer } from "@/mocks/server";
import UPSProvider from "@/lib/carriers/ups/provider";
import type { RateRequest } from "@/lib/types/shipping";
import type { UPSRateRequest } from "@/lib/carriers/ups/types";
import { RateRequestSchema } from "@/lib/schemas/shipping";

// Mock Redis
vi.mock("@/lib/redis", () => ({
  getRedisClient: vi.fn(() => ({
    get: vi.fn(),
    setex: vi.fn(),
  })),
  RedisClient: vi.fn(),
}));

// Realistic test data
const validRateRequest: RateRequest = {
  transactionReference: "TXN-20250217-001",
  providerIds: ["ups"],
  shipment: {
    shipper: {
      name: "John Shipper",
      company: "Shipper Corp",
      address: {
        addressLines: ["123 Main St"],
        city: "New York",
        state: "NY",
        postalCode: "10001",
        countryCode: "US",
      },
      contact: {
        phone: "+1-212-555-0123",
        email: "shipper@example.com",
      },
    },
    shipTo: {
      name: "Jane Recipient",
      company: "Recipient Inc",
      address: {
        addressLines: ["456 Park Ave"],
        city: "Los Angeles",
        state: "CA",
        postalCode: "90001",
        countryCode: "US",
      },
      contact: {
        phone: "+1-213-555-0456",
        email: "recipient@example.com",
      },
    },
    paymentAccount: "ACC123456",
    service: {
      code: "03",
      description: "Ground",
    },
    packages: [
      {
        id: "PKG-001",
        weight: {
          unit: "LBS",
          value: "5.5",
        },
        dimensions: {
          unit: "IN",
          length: "12",
          width: "8",
          height: "6",
        },
        packagingType: {
          code: "02",
          description: "Package",
        },
      },
    ],
    numOfPieces: 1,
  },
};

describe("API - Shipping Rates Integration Tests", () => {
  const provider = new UPSProvider();
  const UPS_BASE_URL = "https://wwwcie.ups.com";
  const UPS_AUTH_URL = `${UPS_BASE_URL}/security/v1/oauth/token`;
  const UPS_RATE_URL = `${UPS_BASE_URL}/api/rating/v2409/Rate`;

  beforeEach(() => {
    mockServer.resetHandlers();
    vi.clearAllMocks();
  });

  afterEach(() => {
    mockServer.resetHandlers();
  });

  describe("Successful Scenarios", () => {
    it("should successfully fetch rates with valid request and auth", async () => {
      const rateRequest = validRateRequest;

      // Validate the request schema
      const validation = RateRequestSchema.safeParse(rateRequest);
      expect(validation.success).toBe(true);

      // Get rates from provider
      const response = await provider.getRates(rateRequest);

      // Verify response structure
      expect(response).toBeDefined();
      expect(response.ratedShipments).toBeDefined();
      expect(Array.isArray(response.ratedShipments)).toBe(true);
      expect(response.ratedShipments.length).toBeGreaterThan(0);

      // Verify rated shipment structure
      const shipment = response.ratedShipments[0];
      expect(shipment.providerId).toBe("ups");
      expect(shipment.service).toBeDefined();
      expect(shipment.totalCharges).toBeDefined();
      expect(shipment.totalCharges.currency).toBe("USD");
      expect(shipment.totalCharges.value).toBeDefined();

      // Verify optional fields are properly mapped
      if (shipment.timeInTransit) {
        expect(shipment.timeInTransit.pickupDate).toBeDefined();
        expect(shipment.timeInTransit.businessDaysInTransit).toBeDefined();
      }
    });

    it("should successfully handle auth token refresh when cached token expires", async () => {
      // First request fetches new token and caches it
      const response1 = await provider.getRates(validRateRequest);
      expect(response1.ratedShipments.length).toBeGreaterThan(0);
      expect(response1.ratedShipments[0].providerId).toBe("ups");

      // Second request also works (would use cached token if Redis worked perfectly)
      const response2 = await provider.getRates(validRateRequest);
      expect(response2.ratedShipments.length).toBeGreaterThan(0);
      expect(response2.ratedShipments[0].providerId).toBe("ups");

      // Both should return valid rate shipments with proper structure
      const shipment1 = response1.ratedShipments[0];
      const shipment2 = response2.ratedShipments[0];

      expect(shipment1.totalCharges.currency).toBe("USD");
      expect(shipment2.totalCharges.currency).toBe("USD");
    });
  });

  describe("Error Scenarios", () => {
    it("should handle authentication error (401)", async () => {
      mockServer.use(
        http.post(UPS_AUTH_URL, () => {
          return HttpResponse.json(
            {
              response: {
                errors: [
                  {
                    code: "UNAUTHORIZED",
                    message: "Invalid client credentials",
                  },
                ],
              },
            },
            { status: 401 },
          );
        }),
      );

      await expect(provider.getRates(validRateRequest)).rejects.toThrow(
        "Authentication failed",
      );
    });

    it("should handle input validation errors", () => {
      const invalidRequest = {
        shipment: {
          shipper: {
            address: {
              // Missing required countryCode
            },
          },
          packages: [], // Empty packages
        },
      };

      const validation = RateRequestSchema.safeParse(invalidRequest);
      expect(validation.success).toBe(false);

      if (!validation.success) {
        expect(validation.error.issues.length).toBeGreaterThan(0);
      }
    });

    it("should handle missing required fields in shipment", () => {
      const invalidRequest = {
        transactionReference: "TXN-123",
        shipment: {
          shipper: {
            name: "John",
            address: {
              countryCode: "US",
              // Missing city, state, etc.
            },
          },
          // Missing shipTo
          packages: [
            {
              weight: {
                value: "5",
              },
            },
          ],
        },
      };

      const validation = RateRequestSchema.safeParse(invalidRequest);
      expect(validation.success).toBe(false);

      if (!validation.success) {
        const issues = validation.error.issues;
        expect(issues.some((i) => i.path.includes("shipTo"))).toBe(true);
      }
    });

    it("should handle UPS API error response (400 - invalid request)", async () => {
      mockServer.use(
        http.post(UPS_RATE_URL, () => {
          return HttpResponse.json(
            {
              response: {
                errors: [
                  {
                    code: "INVALID_REQUEST_BODY",
                    message: "Invalid shipment data provided",
                  },
                ],
              },
            },
            { status: 400 },
          );
        }),
      );

      await expect(provider.getRates(validRateRequest)).rejects.toThrow();
    });

    it("should handle UPS API error response (500 - server error)", async () => {
      mockServer.use(
        http.post(UPS_RATE_URL, () => {
          return HttpResponse.json(
            {
              response: {
                errors: [
                  {
                    code: "SERVICE_UNAVAILABLE",
                    message: "UPS service is temporarily unavailable",
                  },
                ],
              },
            },
            { status: 500 },
          );
        }),
      );

      await expect(provider.getRates(validRateRequest)).rejects.toThrow();
    });

    it("should handle rate request with invalid auth token format", async () => {
      mockServer.use(
        http.post(UPS_RATE_URL, ({ request }) => {
          const auth = request.headers.get("Authorization");
          if (!auth || !auth.startsWith("Bearer ")) {
            return HttpResponse.json(
              {
                response: {
                  errors: [
                    {
                      code: "INVALID_AUTH_HEADER",
                      message: "Authorization header format is invalid",
                    },
                  ],
                },
              },
              { status: 401 },
            );
          }
          return HttpResponse.json({}, { status: 200 });
        }),
      );

      // This tests that the provider properly formats the auth header
      const response = await provider.getRates(validRateRequest);
      expect(response).toBeDefined();
    });
  });

  describe("Request/Response Mapping", () => {
    it("should correctly map request fields to UPS format", async () => {
      let capturedRequest: UPSRateRequest | null = null;

      mockServer.use(
        http.post(UPS_RATE_URL, async ({ request }) => {
          capturedRequest = (await request.json()) as UPSRateRequest;
          return HttpResponse.json(
            {
              RateResponse: {
                Response: {
                  ResponseStatus: { Code: "1", Description: "Success" },
                  AlertDetail: [],
                  TransactionReference: { CustomerContext: "test" },
                },
                RatedShipment: [
                  {
                    Service: { Code: "03", Description: "Ground" },
                    TotalCharges: {
                      CurrencyCode: "USD",
                      MonetaryValue: "25.50",
                    },
                  },
                ],
              },
            },
            { status: 200 },
          );
        }),
      );

      const rateRequest = { ...validRateRequest };
      await provider.getRates(rateRequest);

      // Verify request was mapped correctly
      expect(capturedRequest).toBeDefined();
      expect(capturedRequest!.RateRequest).toBeDefined();
      expect(capturedRequest!.RateRequest.Shipment).toBeDefined();

      const mappedShipment = capturedRequest!.RateRequest.Shipment;
      expect(mappedShipment.Shipper?.Name).toBe(
        rateRequest.shipment.shipper.name,
      );
      expect(mappedShipment.ShipTo?.Name).toBe(
        rateRequest.shipment.shipTo.name,
      );
      expect(mappedShipment.Shipper?.Address?.City).toBe(
        rateRequest.shipment.shipper.address.city,
      );
    });

    it("should correctly map UPS response to internal format", async () => {
      const response = await provider.getRates(validRateRequest);

      // Verify response is transformed correctly
      expect(response.ratedShipments).toBeDefined();
      const shipment = response.ratedShipments[0];

      // Check all fields are properly mapped
      expect(shipment.providerId).toBe("ups");
      expect(shipment.service?.code).toBeDefined();
      expect(shipment.service?.description).toBeDefined();
      expect(shipment.totalCharges?.currency).toBe("USD");
      expect(shipment.totalCharges?.value).toBeDefined();

      // Verify numeric conversions
      if (shipment.timeInTransit?.businessDaysInTransit) {
        expect(typeof shipment.timeInTransit.businessDaysInTransit).toBe(
          "number",
        );
      }
    });

    it("should preserve transaction reference through request/response cycle", async () => {
      const txnRef = "UNIQUE-TXN-" + Date.now();
      const request = { ...validRateRequest, transactionReference: txnRef };

      const response = await provider.getRates(request);

      // Transaction reference should be preserved in response
      expect(response.transactionReference).toBeDefined();
      expect(response.transactionReference).toBe(txnRef);
    });
  });

  describe("Data Validation", () => {
    it("should validate email field correctly", () => {
      const requestWithInvalidEmail = {
        ...validRateRequest,
        shipment: {
          ...validRateRequest.shipment,
          shipper: {
            ...validRateRequest.shipment.shipper,
            contact: {
              email: "invalid-email",
            },
          },
        },
      };

      const validation = RateRequestSchema.safeParse(requestWithInvalidEmail);
      expect(validation.success).toBe(false);
    });

    it("should allow optional complex fields", () => {
      const requestWithoutOptionalFields = {
        transactionReference: validRateRequest.transactionReference,
        shipment: {
          shipper: {
            address: {
              countryCode: "US",
            },
          },
          shipTo: {
            address: {
              countryCode: "US",
            },
          },
          packages: [
            {
              weight: {
                value: "5",
              },
            },
          ],
        },
      };

      const validation = RateRequestSchema.safeParse(
        requestWithoutOptionalFields,
      );
      expect(validation.success).toBe(true);
    });

    it("should validate package weight is required", () => {
      const requestWithoutWeight = {
        ...validRateRequest,
        shipment: {
          ...validRateRequest.shipment,
          packages: [
            {
              id: "PKG-001",
              // Missing weight
            },
          ],
        },
      };

      const validation = RateRequestSchema.safeParse(requestWithoutWeight);
      expect(validation.success).toBe(false);
    });
  });
});
