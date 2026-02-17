import type { RateRequest, RateResponse } from "./shipping";

export type TokenAuth = { type: "token"; token: string };
export type ApiKeyAuth = { type: "apiKey"; key: string; headerName?: string };

export type CarrierAuth = TokenAuth | ApiKeyAuth;

export type CarrierConfig = Record<string, unknown>;

export type CarrierId = "ups" | "fedex";

export interface CarrierProvider {
  id: CarrierId;
  name: string;
  auth?: CarrierAuth;
  config?: CarrierConfig;
  initialize?: () => Promise<void> | void;
  getRates: (request: RateRequest) => Promise<RateResponse>;
}
