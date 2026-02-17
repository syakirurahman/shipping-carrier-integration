export type UPSElementIdentifier = {
  Code?: string | null;
  Value?: string | null;
};

export type UPSElementLevelInformation = {
  Level?: string;
  ElementIdentifier?: UPSElementIdentifier[];
};

export type UPSAlertDetail = {
  Code?: string;
  Description?: string;
  ElementLevelInformation?: UPSElementLevelInformation;
};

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
  Accessorial?: Array<{ Code?: string | null; Description?: string | null }>;
  ItemizedCharges?: Array<{
    Code?: string | null;
    Description?: string | null;
    CurrencyCode?: string | null;
    MonetaryValue?: string | null;
    SubType?: string | null;
  }>;
  NegotiatedCharges?: UPSNegotiatedCharges;
  SimpleRate?: { Code?: string };
  RateModifier?: Array<{
    ModifierType?: string | null;
    ModifierDesc?: string | null;
    Amount?: string | null;
  }>;
};

export type UPSFRSCharge = {
  CurrencyCode?: string;
  MonetaryValue?: string;
};

export type UPSFreightDensityRate = {
  Density?: string;
  TotalCubicFeet?: string;
};

export type UPSHandlingUnit = {
  Quantity?: string;
  Type?: { Code?: string | null; Description?: string | null };
  Dimensions?: {
    UnitOfMeasurement?: string | null;
    Length?: string | null;
    Width?: string | null;
    Height?: string | null;
  };
  AdjustedHeight?: { Value?: string | null; UnitOfMeasurement?: string | null };
};

export type UPSFRSShipmentData = {
  TransportationCharges?: {
    GrossCharge?: UPSFRSCharge;
    DiscountAmount?: UPSFRSCharge;
    DiscountPercentage?: string;
    NetCharge?: UPSFRSCharge;
  };
  FreightDensityRate?: UPSFreightDensityRate;
  HandlingUnits?: UPSHandlingUnit[];
};

export type UPSNegotiatedCharges = {
  RateModifier?: Array<{
    ModifierType?: string | null;
    ModifierDesc?: string | null;
    Amount?: string | null;
  } | null>;
  ItemizedCharges?: Array<{
    Code?: string | null;
    Description?: string | null;
    CurrencyCode?: string | null;
    MonetaryValue?: string | null;
    SubType?: string | null;
  } | null>;
};

export type UPSRatedShipment = {
  Disclaimer?: Array<{ Code?: string; Description?: string }>;
  Service?: { Code?: string; Description?: string };
  RateChart?: string;
  Zone?: string;
  RatedShipmentAlert?: Array<{ Code?: string; Description?: string }>;
  BillableWeightCalculationMethod?: string;
  RatingMethod?: string;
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
  FRSShipmentData?: UPSFRSShipmentData;
  ServiceOptionsCharges?: { CurrencyCode?: string; MonetaryValue?: string };
  TaxCharges?: Array<{ Type?: string; MonetaryValue?: string }>;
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
    RateModifier?: Array<{
      ModifierType?: string;
      ModifierDesc?: string;
      Amount?: string;
    }>;
    TaxCharges?: Array<{ Type?: string; MonetaryValue?: string }>;
    TotalCharge?: { CurrencyCode?: string; MonetaryValue?: string };
    TotalChargesWithTaxes?: { CurrencyCode?: string; MonetaryValue?: string };
  };
  RatedPackage?: UPSRatedPackage[];
  TimeInTransit?: UPSTimeInTransit;
  GuaranteedDelivery?: UPSGuaranteedDelivery;
  RoarRatedIndicator?: string;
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
      AlertDetail?: UPSAlertDetail[];
      TransactionReference?: { CustomerContext?: string };
    };
    RatedShipment?: UPSRatedShipment[];
  };
};

export type UPSError = {
  code: string;
  message: string;
};

export type UPSErrorResponse = {
  response: {
    errors: UPSError[];
  };
};

export default {} as unknown;
