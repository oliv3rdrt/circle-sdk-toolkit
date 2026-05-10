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
    const result = await fetchAttestation(messageHash);

    if (result.status === "complete" && result.attestation) {
      console.log(`Attestation received after ${attempts} attempt(s)`);
      return result.attestation;
    }

    console.log(`  [attempt ${attempts}] status=${result.status} - retrying in ${pollIntervalMs}ms`);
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
