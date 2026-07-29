import axios from "axios";

// CCTP attestation service endpoint
const ATTESTATION_BASE_URL = "https://iris-api-sandbox.circle.com/v1/attestations";

export type AttestationStatus = "pending_confirmations" | "complete";

export interface AttestationResponse {
  attestation: string | null;
  status: AttestationStatus;
}

export async function fetchAttestation(messageHash: string): Promise<AttestationResponse> {
  const url = `${ATTESTATION_BASE_URL}/${messageHash}`;
  const { data } = await axios.get<AttestationResponse>(url);
  return data;
}

export async function pollForAttestation(
  messageHash: string,
  pollIntervalMs: number = 5000,
  timeoutMs: number = 300000
): Promise<string> {
  const deadline = Date.now() + timeoutMs;
  let attempts = 0;

  console.log(`Polling for attestation: ${messageHash}`);

  while (Date.now() < deadline) {
    attempts++;
    try {
      const result = await fetchAttestation(messageHash);

      if (result.status === "complete" && result.attestation) {
        console.log(`Attestation received after ${attempts} attempt(s)`);
        return result.attestation;
      }

      console.log(`  [attempt ${attempts}] status=${result.status} - retrying in ${pollIntervalMs}ms`);
    } catch (error) {
      // Early on, the endpoint returns 404 until the message is indexed, and
      // transient network errors can happen too. Neither should abort the
      // transfer, so treat them as still pending and keep polling. Anything else
      // is a real failure and is rethrown.
      const stillPending =
        axios.isAxiosError(error) &&
        (error.response === undefined || error.response.status === 404);
      if (!stillPending) throw error;
      console.log(`  [attempt ${attempts}] not indexed yet - retrying in ${pollIntervalMs}ms`);
    }
    await new Promise((r) => setTimeout(r, pollIntervalMs));
  }

  throw new Error(
    `Attestation timed out for ${messageHash} after ${timeoutMs}ms (${attempts} attempts)`
  );
}

export function hashMessage(messageBytes: string): string {
  // keccak256 hash of the raw message bytes returned from the burn transaction
  const { ethers } = require("ethers");
  return ethers.keccak256(messageBytes);
}
