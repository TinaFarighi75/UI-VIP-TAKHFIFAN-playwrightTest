import type { APIResponse } from "@playwright/test";
import { setTimeout as delay } from "node:timers/promises";

export function isTemporaryGatewayError(status: number): boolean {
  return status === 502 || status === 503 || status === 504;
}

// Use for reads and login requests only. Package writes may already have committed.
export async function retryTemporaryGatewayError(
  request: () => Promise<APIResponse>,
): Promise<APIResponse> {
  const backoff = [1_000, 3_000, 7_000];
  for (const wait of backoff) {
    const response = await request();
    if (!isTemporaryGatewayError(response.status())) return response;
    await response.dispose();
    await delay(wait);
  }
  return request();
}
