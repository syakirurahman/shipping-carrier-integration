export class UPSAPIError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string,
  ) {
    super(message);
    this.name = "UPSAPIError";
  }
}

export function parseUPSErrorResponse(
  statusCode: number,
  data: unknown,
): UPSAPIError {
  try {
    const errorData = data as {
      response?: { errors?: Array<{ code?: string; message?: string }> };
    };
    const errors = errorData.response?.errors || [];

    if (errors.length > 0) {
      const firstError = errors[0];
      return new UPSAPIError(
        statusCode,
        firstError.code || "UNKNOWN_ERROR",
        firstError.message || "Unknown error",
      );
    }

    return new UPSAPIError(
      statusCode,
      "UNKNOWN_ERROR",
      "An unknown error occurred",
    );
  } catch (error) {
    return new UPSAPIError(
      statusCode,
      "PARSE_ERROR",
      `Failed to parse error response: ${String(error)}`,
    );
  }
}
