# Shipping Carrier Integration Service

A TypeScript backend service that provides a unified interface for fetching shipping rates from multiple carriers (UPS, FedEx, etc.).

## Overview

This service abstracts carrier APIs so your application can:

- Query shipping rates from multiple carriers with a single API endpoint
- Transparently manage carrier authentication (OAuth 2.0 tokens with caching)
- Easily add new carriers without changing existing code
- Handle errors gracefully with structured responses

## Implementation

✅ Rate API endpoint (`POST /api/rates`)  
✅ OAuth 2.0 token management with Redis caching  
✅ Extensible carrier factory pattern  
✅ Type-safe request/response handling with Zod validation  
✅ Structured error handling  
✅ Integration tests with mocked HTTP responses

## Project Structure

```
src/
├── app/api/rates/route.ts            # POST /api/rates endpoint
├── lib/
│   ├── carriers/
│   │   ├── factory.ts                # Carrier registry
│   │   ├── ups/                      # UPS implementation
│   │   └── fedex/                    # FedEx implementation
│   ├── types/                        # Domain & carrier types
│   ├── schemas/                      # Zod validation
│   ├── errors.ts                     # Error classes
│   ├── logger.ts                     # Request logging
│   └── redis.ts                      # Token caching
├── mocks/                            # MSW stubbed APIs
└── tests/                            # Integration tests
```

## Getting Started

### Install Dependencies

```bash
pnpm install
```

### Setup Environment

```bash
cp .env.example .env
```

Fill in credentials in `.env`. See [.env.example](.env.example) for details.

### Run Development Server

```bash
pnpm dev
```

Server runs at `http://localhost:3000`

### Run Tests

```bash
# Run all tests
pnpm test

# Watch mode
pnpm test -- --watch

# UI dashboard
pnpm test:ui
```

### Test with cURL

Start the dev server, then:

```bash
curl -X POST http://localhost:3000/api/rates \
  -H "Content-Type: application/json" \
  -d '{"transactionReference":"TXN-001","shipment":{"shipper":{"name":"John Shipper","company":"Shipper Corp","address":{"addressLines":["123 Main St"],"city":"New York","state":"NY","postalCode":"10001","countryCode":"US"}},"shipTo":{"name":"Jane Receiver","company":"Receiver Inc","address":{"addressLines":["456 Oak Ave"],"city":"Los Angeles","state":"CA","postalCode":"90001","countryCode":"US"}},"packages":[{"weight":{"value":"5","unit":"LB"},"dimensions":{"height":"10","width":"10","length":"10","unit":"IN"}}]},"providerIds":["ups"]}'
```

**Response:**

```json
{
  "transactionReference": "TXN-001",
  "ratedShipments": [
    {
      "providerId": "ups",
      "service": { "code": "03", "description": "Ground" },
      "totalCharges": { "currency": "USD", "value": "25.50" },
      "timeInTransit": {
        "pickupDate": "2026-02-17",
        "estimatedArrivalDate": "2026-02-20",
        "businessDaysInTransit": 3,
        "serviceSummary": "Ground"
      },
      "guaranteedDelivery": {
        "businessDaysInTransit": 3,
        "scheduledDeliveryDate": "2026-02-20",
        "isGuaranteed": true
      }
    }
  ]
}
```

## Extending to New Carriers

To add a new carrier like FedEx, USPS or DHL:

1. Create `src/lib/carriers/{carrier}/provider.ts` implementing the `CarrierProvider` interface
2. Add authentication logic if needed in `auth.ts`
3. Create a mapper to convert carrier responses to our domain types
4. Register the provider in `src/lib/carriers/factory.ts`
5. Write integration tests

No changes needed to the API endpoint or business logic—the factory pattern handles it automatically.
