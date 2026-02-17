import type { CarrierProvider, CarrierId } from "@/lib/types/carriers";
import FedexProvider from "./fedex/provider";
import UPSProvider from "./ups/provider";

const providers: Record<CarrierId, CarrierProvider> = {
  ups: new UPSProvider(),
  fedex: new FedexProvider(),
};

export function getCarrierProvider(carrierId: CarrierId): CarrierProvider {
  const provider = providers[carrierId];
  if (!provider) {
    throw new Error(`Unknown carrier: ${carrierId}`);
  }
  return provider;
}

export function getAllActiveProviders(): CarrierProvider[] {
  return Object.values(providers).filter(Boolean);
}
