import { RedisClient } from "@/lib/redis";
import type { UPSAuthToken } from "./types";

const UPS_BASE_URL = process.env.UPS_BASE_URL || "https://wwwcie.ups.com";
const UPS_CLIENT_ID = process.env.UPS_CLIENT_ID || "";
const UPS_CLIENT_SECRET = process.env.UPS_CLIENT_SECRET || "";
const UPS_MERCHANT_ID = process.env.UPS_MERCHANT_ID || "";

export async function getUPSAuthToken(redis: RedisClient): Promise<string> {
  const cacheKey = "ups:auth:token";

  try {
    const cachedToken = await redis.get(cacheKey);
    if (cachedToken) {
      return cachedToken;
    }
  } catch (err) {
    console.warn("Failed to retrieve token from redis cache", err);
  }

  try {
    const authHeader = Buffer.from(
      `${UPS_CLIENT_ID}:${UPS_CLIENT_SECRET}`,
    ).toString("base64");
    const authUrl = `${UPS_BASE_URL}/security/v1/oauth/token`;

    const response = await fetch(authUrl, {
      method: "POST",
      headers: {
        Authorization: `Basic ${authHeader}`,
        "Content-Type": "application/x-www-form-urlencoded",
        "x-merchant-id": UPS_MERCHANT_ID,
      },
      body: "grant_type=client_credentials",
    });

    if (!response.ok) {
      throw new Error(`UPS auth failed with status ${response.status}`);
    }

    const data: UPSAuthToken = await response.json();
    const accessToken = data.access_token;
    const expiresIn =
      typeof data.expires_in === "string"
        ? parseInt(data.expires_in, 10)
        : data.expires_in;

    try {
      await redis.setex(cacheKey, expiresIn - 60, accessToken);
    } catch (err) {
      console.warn("Failed to cache token in redis", err);
    }

    return accessToken;
  } catch (error) {
    console.error("UPS authentication error:", error);
    throw new Error("Authentication failed");
  }
}
