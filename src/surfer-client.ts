import axios from "axios";

// Base URL for Surfer SEO API
const BASE_URL = "https://app.surferseo.com/api/v1";

/**
 * Custom error class for Surfer API errors
 */
export class SurferApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SurferApiError";
  }
}

/**
 * Make an API request to the Surfer SEO API
 * @param endpoint - API endpoint (e.g., "/content_editors/123/terms")
 * @param method - HTTP method (GET, POST, PATCH)
 * @param data - Optional request body data
 * @returns API response data
 */
export async function makeAPIRequest(
  endpoint: string,
  method: "GET" | "POST" | "PATCH" = "GET",
  data?: any
) {
  const apiKey = process.env.SURFER_API_KEY;

  if (!apiKey) {
    throw new SurferApiError("SURFER_API_KEY environment variable is not set");
  }

  try {
    const response = await axios({
      method,
      url: `${BASE_URL}${endpoint}`,
      headers: {
        "API-KEY": apiKey,
        "Content-Type": "application/json",
      },
      data,
    });

    return response.data;
  } catch (error: any) {
    if (error.response) {
      throw new SurferApiError(
        `Surfer SEO API Error: ${error.response?.data?.message || error.message}`
      );
    }
    throw new SurferApiError(`Network Error: ${error.message || "Unknown error"}`);
  }
}
