// SPDX-License-Identifier: Apache-2.0
// Compile veillab-risk.compact before importing the generated Witnesses type.
import type { Witnesses } from "./managed/veillab-risk/contract/index.js";

/** This secret must be generated and stored in local encrypted private state. */
export type RiskPrivateState = Readonly<{ secretKey: Uint8Array }>;
export const witnesses: Witnesses<RiskPrivateState> = {
  localSecretKey: ({ privateState }) => [privateState, privateState.secretKey],
};
