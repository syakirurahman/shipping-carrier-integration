import type {
  RateRequest,
  RatedShipment,
  RateResponse,
} from "@/lib/types/shipping";
import type { UPSRateRequest, UPSRateResponse } from "./types";

export function mapRequestToUPS(request: RateRequest): UPSRateRequest {
  const { shipment, transactionReference } = request;

  return {
    RateRequest: {
      Request: {
        TransactionReference: {
          CustomerContext: transactionReference || "ShippingRateRequest",
        },
      },
      Shipment: {
        Shipper: {
          Name: shipment.shipper.name,
          ShipperNumber: "",
          Address: {
            AddressLine: shipment.shipper.address.addressLines || [],
            City: shipment.shipper.address.city,
            StateProvinceCode: shipment.shipper.address.state,
            PostalCode: shipment.shipper.address.postalCode,
            CountryCode: shipment.shipper.address.countryCode,
          },
        },
        ShipTo: {
          Name: shipment.shipTo.name,
          Address: {
            AddressLine: shipment.shipTo.address.addressLines || [],
            City: shipment.shipTo.address.city,
            StateProvinceCode: shipment.shipTo.address.state,
            PostalCode: shipment.shipTo.address.postalCode,
            CountryCode: shipment.shipTo.address.countryCode,
          },
        },
        ...(shipment.shipFrom && {
          ShipFrom: {
            Name: shipment.shipFrom.name,
            Address: {
              AddressLine: shipment.shipFrom.address.addressLines || [],
              City: shipment.shipFrom.address.city,
              StateProvinceCode: shipment.shipFrom.address.state,
              PostalCode: shipment.shipFrom.address.postalCode,
              CountryCode: shipment.shipFrom.address.countryCode,
            },
          },
        }),
        PaymentDetails: {
          ShipmentCharge: [
            {
              Type: "01",
              BillShipper: {
                AccountNumber: shipment.paymentAccount || "",
              },
            },
          ],
        },
        ...(shipment.service && {
          Service: {
            Code: shipment.service.code,
            Description: shipment.service.description,
          },
        }),
        NumOfPieces: String(shipment.numOfPieces || shipment.packages.length),
        Package: {
          SimpleRate: shipment.packages[0]?.simpleRate
            ? {
                Description: shipment.packages[0].simpleRate.description,
                Code: shipment.packages[0].simpleRate.code,
              }
            : undefined,
          PackagingType: shipment.packages[0]?.packagingType
            ? {
                Code: shipment.packages[0].packagingType.code,
                Description: shipment.packages[0].packagingType.description,
              }
            : undefined,
          Dimensions: shipment.packages[0]?.dimensions && {
            UnitOfMeasurement: {
              Code: shipment.packages[0].dimensions.unit || "IN",
              Description: "Inches",
            },
            Length: shipment.packages[0].dimensions.length,
            Width: shipment.packages[0].dimensions.width,
            Height: shipment.packages[0].dimensions.height,
          },
          PackageWeight: {
            UnitOfMeasurement: {
              Code: shipment.packages[0]?.weight?.unit || "LBS",
              Description: "Pounds",
            },
            Weight: shipment.packages[0]?.weight?.value,
          },
        },
      },
    },
  };
}

export function mapUPSResponseToRateResponse(
  response: UPSRateResponse,
  transactionReference?: string,
): RateResponse {
  const ratedShipments: RatedShipment[] = (
    response.RateResponse?.RatedShipment || []
  ).map((shipment) => {
    const totalCharges = shipment.TotalCharges || {
      CurrencyCode: "USD",
      MonetaryValue: "0",
    };

    return {
      providerId: "ups",
      service: shipment.Service
        ? {
            code: shipment.Service.Code,
            description: shipment.Service.Description,
          }
        : {},
      totalCharges: {
        currency: totalCharges.CurrencyCode || "USD",
        value: totalCharges.MonetaryValue || "0",
      },
      ...(shipment.TimeInTransit && {
        timeInTransit: {
          pickupDate: shipment.TimeInTransit.PickupDate || undefined,
          estimatedArrivalDate:
            shipment.TimeInTransit.ServiceSummary?.EstimatedArrival?.Arrival
              ?.Date || undefined,
          businessDaysInTransit: shipment.TimeInTransit.ServiceSummary
            ?.EstimatedArrival?.BusinessDaysInTransit
            ? parseInt(
                shipment.TimeInTransit.ServiceSummary.EstimatedArrival
                  .BusinessDaysInTransit,
                10,
              )
            : undefined,
          serviceSummary:
            shipment.TimeInTransit.ServiceSummary?.Service?.Description ||
            undefined,
        },
      }),
      ...(shipment.GuaranteedDelivery && {
        guaranteedDelivery: {
          businessDaysInTransit: shipment.GuaranteedDelivery
            .BusinessDaysInTransit
            ? parseInt(shipment.GuaranteedDelivery.BusinessDaysInTransit, 10)
            : undefined,
          deliveryByTime:
            shipment.GuaranteedDelivery.DeliveryByTime || undefined,
          scheduledDeliveryDate:
            shipment.GuaranteedDelivery.ScheduledDeliveryDate || undefined,
          isGuaranteed: !!shipment.GuaranteedDelivery.BusinessDaysInTransit,
        },
      }),
    };
  });

  const alerts = [
    ...(response.RateResponse?.Response?.Alert || []),
    ...(response.RateResponse?.Response?.AlertDetail?.map((d) => ({
      Code: d.Code,
      Description: d.Description,
    })) || []),
  ];

  return {
    transactionReference,
    status: response.RateResponse?.Response?.ResponseStatus
      ? {
          code: response.RateResponse.Response.ResponseStatus.Code,
          message: response.RateResponse.Response.ResponseStatus.Description,
        }
      : undefined,
    alerts,
    ratedShipments,
  };
}
