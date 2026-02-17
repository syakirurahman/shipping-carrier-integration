export type UPSAuthToken = {
  token_type: string;
  issued_at: string;
  client_id: string;
  access_token: string;
  scope: string;
  expires_in: number;
  refresh_count: string;
  status: string;
};

export type UPSUnitOfMeasurement = {
  Code?: string;
  Description?: string | null;
};

export type UPSAddress = {
  AddressLine?: string[];
  City?: string;
  StateProvinceCode?: string;
  PostalCode?: string;
  CountryCode?: string;
};

export type UPSparty = {
  Name?: string;
  ShipperNumber?: string;
  Address?: UPSAddress;
};

export type UPSPackage = {
  SimpleRate?: { Description?: string; Code?: string };
  PackagingType?: { Code?: string; Description?: string };
  Dimensions?: {
    UnitOfMeasurement?: UPSUnitOfMeasurement;
    Length?: string;
    Width?: string;
    Height?: string;
  };
  PackageWeight?: {
    UnitOfMeasurement?: UPSUnitOfMeasurement;
    Weight?: string;
  };
};

export type UPSRateRequest = {
  RateRequest: {
    Request?: {
      TransactionReference?: { CustomerContext?: string };
    };
    Shipment: {
      Shipper?: UPSparty;
      ShipTo?: UPSparty & { Address?: UPSAddress };
      ShipFrom?: UPSparty & { Address?: UPSAddress };
      PaymentDetails?: {
        ShipmentCharge?: Array<{
          Type?: string;
          BillShipper?: { AccountNumber?: string };
        }>;
      };
      Service?: { Code?: string; Description?: string };
      NumOfPieces?: string | number;
      Package?: UPSPackage;
    };
  };
};

export type UPSResponseStatus = {
  Code?: string;
  Description?: string;
};

export type UPSRatedPackage = {
  BaseServiceCharge?: { CurrencyCode?: string; MonetaryValue?: string };
  TransportationCharges?: { CurrencyCode?: string; MonetaryValue?: string };
  ServiceOptionsCharges?: { CurrencyCode?: string; MonetaryValue?: string };
  TotalCharges?: { CurrencyCode?: string; MonetaryValue?: string };
  Weight?: string;
  BillingWeight?: { UnitOfMeasurement?: UPSUnitOfMeasurement; Weight?: string };
};

export type UPSRatedShipment = {
  Disclaimer?: Array<{ Code?: string; Description?: string }>;
  Service?: { Code?: string; Description?: string };
  Zone?: string;
  BillingWeight?: { UnitOfMeasurement?: UPSUnitOfMeasurement; Weight?: string };
  TransportationCharges?: { CurrencyCode?: string; MonetaryValue?: string };
  BaseServiceCharge?: { CurrencyCode?: string; MonetaryValue?: string };
  ItemizedCharges?: Array<{
    Code?: string;
    Description?: string;
    CurrencyCode?: string;
    MonetaryValue?: string;
    SubType?: string;
  }>;
  TotalCharges?: { CurrencyCode?: string; MonetaryValue?: string };
  TotalChargesWithTaxes?: { CurrencyCode?: string; MonetaryValue?: string };
  NegotiatedRateCharges?: {
    BaseServiceCharge?: Array<{
      CurrencyCode?: string;
      MonetaryValue?: string;
    }>;
    ItemizedCharges?: Array<{
      Code?: string;
      Description?: string;
      CurrencyCode?: string;
      MonetaryValue?: string;
    }>;
    TotalCharge?: { CurrencyCode?: string; MonetaryValue?: string };
  };
  RatedPackage?: UPSRatedPackage[];
  TimeInTransit?: UPSTimeInTransit;
  GuaranteedDelivery?: UPSGuaranteedDelivery;
};

export type UPSTimeInTransit = {
  PickupDate?: string | null;
  DocumentsOnlyIndicator?: string | null;
  PackageBillType?: string | null;
  ServiceSummary?: {
    Service?: { Description?: string | null } | null;
    GuaranteedIndicator?: string | null;
    Disclaimer?: string | null;
    EstimatedArrival?: {
      Arrival?: { Date?: string | null; Time?: string | null } | null;
      BusinessDaysInTransit?: string | null;
    } | null;
    SaturdayDelivery?: string | null;
  } | null;
  AutoDutyCode?: string | null;
  Disclaimer?: string | null;
};

export type UPSGuaranteedDelivery = {
  BusinessDaysInTransit?: string | null;
  DeliveryByTime?: string | null;
  ScheduledDeliveryDate?: string | null;
};

export type UPSRateResponse = {
  RateResponse: {
    Response?: {
      ResponseStatus?: UPSResponseStatus;
      Alert?: Array<{ Code?: string; Description?: string }>;
      TransactionReference?: { CustomerContext?: string };
    };
    RatedShipment?: UPSRatedShipment[];
  };
};

export default {} as unknown;
