import { z } from "zod";

export const AddressSchema = z.object({
  addressLines: z.array(z.string()).optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  postalCode: z.string().optional(),
  countryCode: z.string(),
});

export const ContactSchema = z.object({
  phone: z.string().optional(),
  email: z.string().email().optional(),
});

export const PartySchema = z.object({
  name: z.string().optional(),
  company: z.string().optional(),
  address: AddressSchema,
  contact: ContactSchema.optional(),
});

export const DimensionsSchema = z.object({
  unit: z.string().optional(),
  length: z.string().optional(),
  width: z.string().optional(),
  height: z.string().optional(),
});

export const WeightSchema = z.object({
  unit: z.string().optional(),
  value: z.string(),
});

export const PackagingTypeSchema = z.object({
  code: z.string().optional(),
  description: z.string().optional(),
});

export const SimpleRateSchema = z.object({
  code: z.string().optional(),
  description: z.string().optional(),
});

export const ShipmentPackageSchema = z.object({
  id: z.string().optional(),
  packagingType: PackagingTypeSchema.optional(),
  simpleRate: SimpleRateSchema.optional(),
  dimensions: DimensionsSchema.optional(),
  weight: WeightSchema,
});

export const ShipmentSchema = z.object({
  shipper: PartySchema,
  shipTo: PartySchema,
  shipFrom: PartySchema.optional(),
  paymentAccount: z.string().optional(),
  service: z
    .object({ code: z.string().optional(), description: z.string().optional() })
    .optional(),
  packages: z.array(ShipmentPackageSchema),
  numOfPieces: z.number().int().optional(),
});

export const CarrierIdEnum = z.enum(["ups", "fedex"]);

export const RateRequestSchema = z.object({
  transactionReference: z.string().optional(),
  providerIds: z.array(CarrierIdEnum).optional(),
  shipment: ShipmentSchema,
});

export type RateRequestInput = z.infer<typeof RateRequestSchema>;
