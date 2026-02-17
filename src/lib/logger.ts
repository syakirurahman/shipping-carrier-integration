export interface ExternalRequestLog {
  timestamp: Date;
  provider: string;
  method: string;
  url: string;
  status?: number;
  error?: string;
  duration: number;
}

/**
 * Logs every external API request made by the application.
 * This function tracks all requests (success and error) for monitoring and debugging purposes.
 * @param log - The request log details including provider, method, URL, status, and error info
 */
export async function logExternalRequest(
  log: ExternalRequestLog,
): Promise<void> {
  // TODO: Implement logging to your logging service
  // This should store the request details for tracking and monitoring
  // Examples: database, logging service (DataDog, Sentry, etc.), or file system
  console.log("[External Request]", log);
}
