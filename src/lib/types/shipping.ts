export type CurrencyAmount = {
  currency: string;
  value: string;
};

export type Address = {
  addressLines?: string[];
  city?: string;
  state?: string;
  postalCode?: string;
  countryCode: string;
};

export type Party = {
  name?: string;
  company?: string;
  address: Address;
  contact?: {
    phone?: string;
    email?: string;
  };
};

export type Dimensions = {
  unit?: string;
  length?: string;
  width?: string;
  height?: string;
};

export type Weight = {
  unit?: string;
  value: string;
};

export type ShipmentPackage = {
  id?: string;
  packagingType?: { code?: string; description?: string };
  simpleRate?: { code?: string; description?: string };
  dimensions?: Dimensions;
  weight: Weight;
};

export type Shipment = {
  shipper: Party;
  shipTo: Party;
  shipFrom?: Party;
  paymentAccount?: string;
  service?: { code?: string; description?: string };
  packages: ShipmentPackage[];
  numOfPieces?: number;
};

export type RateRequest = {
  transactionReference?: string;
  providerIds?: CarrierId[];
  shipment: Shipment;
};

export type Alert = {
  Code?: string;
  Description?: string;
};

export type RatedPackage = {
  packageId?: string;
  weight?: Weight;
  billingWeight?: Weight;
  baseServiceCharge?: CurrencyAmount;
  totalCharges?: CurrencyAmount;
};

export type TimeInTransit = {
  pickupDate?: string;
  estimatedArrivalDate?: string;
  businessDaysInTransit?: number;
  serviceSummary?: string;
};

export type GuaranteedDelivery = {
  businessDaysInTransit?: number;
  deliveryByTime?: string;
  scheduledDeliveryDate?: string;
  isGuaranteed?: boolean;
};

export type RatedShipment = {
  providerId: CarrierId;
  service: { code?: string; description?: string };
  totalCharges: CurrencyAmount;
  packages?: RatedPackage[];
  timeInTransit?: TimeInTransit;
  guaranteedDelivery?: GuaranteedDelivery;
  raw?: unknown;
};

export type RateResponse = {
  transactionReference?: string;
  status?: { code?: string; message?: string };
  alerts?: Alert[];
  ratedShipments: RatedShipment[];
};

export type CarrierId = string;
