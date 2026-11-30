/** Local-only privacy helpers. Not Midnight proofs or cryptographic policy attestations. */
export type StrategyDraft = {
  version: 1;
  title: string;
  asset: string;
  prompt: string;
  riskBps: number;
};

export type PrivateBackup = {
  kind: "veillab-private-backup";
  version: 1;
  createdAt: string;
  saltHex: string;
  digestHex: string;
  draft: StrategyDraft;
};

export type PublicReceipt = {
  kind: "veillab-local-claim";
  version: 1;
  createdAt: string;
  digestHex: string;
  publicMaxRiskBps: number;
  claimedPass: boolean;
  verification: "unverified-local-claim";
  disclosedAsset?: string;
};

export function riskToBps(percent: number): number {
  if (!Number.isFinite(percent) || percent < 0 || percent > 100) {
    throw new Error("Risk must be between 0 and 100 percent.");
  }
  return Math.round(percent * 100);
}

export function evaluateLocalRisk(riskBps: number, maxRiskBps: number): boolean {
  if (!Number.isInteger(riskBps) || !Number.isInteger(maxRiskBps) ||
      riskBps < 0 || riskBps > 10000 || maxRiskBps < 1 || maxRiskBps > 10000) {
    throw new Error("Invalid risk policy values.");
  }
  return riskBps <= maxRiskBps;
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, x => x.toString(16).padStart(2, "0")).join("");
}
function fromHex(value: string): Uint8Array {
  if (!/^[0-9a-f]{64}$/i.test(value)) throw new Error("Salt must be 32 bytes in hex.");
  return new Uint8Array(value.match(/../g)!.map(x => parseInt(x, 16)));
}

/** Fixed field order deliberately defines the local commitment format (v1). */
export function serializePrivateDraft(draft: StrategyDraft, saltHex: string): string {
  fromHex(saltHex);
  if (draft.version !== 1 || !Number.isInteger(draft.riskBps) || draft.riskBps < 0 || draft.riskBps > 10000) {
    throw new Error("Invalid private draft.");
  }
  return JSON.stringify({
    domain: "veillab-local-commitment-v1",
    version: 1,
    saltHex: saltHex.toLowerCase(),
    title: draft.title,
    asset: draft.asset,
    prompt: draft.prompt,
    riskBps: draft.riskBps,
  });
}

export async function sha256Hex(data: string): Promise<string> {
  if (!globalThis.crypto?.subtle) throw new Error("Web Crypto requires HTTPS or localhost.");
  const digest = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(data));
  return toHex(new Uint8Array(digest));
}

export async function createPrivateBackup(draft: StrategyDraft): Promise<PrivateBackup> {
  if (!globalThis.crypto?.getRandomValues) throw new Error("Web Crypto is unavailable.");
  const salt = new Uint8Array(32);
  globalThis.crypto.getRandomValues(salt);
  const saltHex = toHex(salt);
  return {
    kind: "veillab-private-backup",
    version: 1,
    createdAt: new Date().toISOString(),
    saltHex,
    digestHex: await sha256Hex(serializePrivateDraft(draft, saltHex)),
    draft: { ...draft },
  };
}

export async function verifyPrivateBackup(backup: PrivateBackup): Promise<boolean> {
  if (backup.kind !== "veillab-private-backup" || backup.version !== 1 ||
      !/^[a-f0-9]{64}$/i.test(backup.digestHex)) return false;
  return (await sha256Hex(serializePrivateDraft(backup.draft, backup.saltHex))) === backup.digestHex.toLowerCase();
}

export function makePublicReceipt(backup: PrivateBackup, maxRiskBps: number, discloseAsset: boolean): PublicReceipt {
  const claimedPass = evaluateLocalRisk(backup.draft.riskBps, maxRiskBps);
  return {
    kind: "veillab-local-claim",
    version: 1,
    createdAt: backup.createdAt,
    digestHex: backup.digestHex,
    publicMaxRiskBps: maxRiskBps,
    claimedPass,
    verification: "unverified-local-claim",
    ...(discloseAsset ? { disclosedAsset: backup.draft.asset } : {}),
  };
}
