# VeilLab AI Compact contract (work-in-progress)

The contract in `veillab-risk.compact` is a **new Midnight-specific feature**. It defines a public maximum risk value (basis points) at deployment and an exported circuit that checks a **private** supplied risk value is positive and does not exceed that maximum. It commits to the risk value without publishing it. The user secret key is supplied through a private witness.

**Security limitation:** The circuit verifies the user's *supplied risk number*; it does not prove that this number was correctly computed from a strategy or authentic backtest. Future work must bind the policy proof to a verifiably derived strategy/risk calculation. The browser SHA-256 commitment uses a separate format and MUST NOT be represented as identical to Midnight `persistentCommit`.

## Build in WSL2 (Windows)

Follow https://docs.midnight.network/guides/windows-compact-setup and https://docs.midnight.network/getting-started/installation. As of 2026-11-30, official ledger-9 networks use toolchain **0.36.1** (language **0.28.0**), but verify the network compatibility matrix before compiling.

```bash
compact --version
compact update 0.36.1
mkdir -p contracts/managed
compact compile contracts/veillab-risk.compact contracts/managed/veillab-risk
```

The source was prepared against published syntax, but **the compiler was not available in the generation environment**. It is not accurate to claim the contract compiles until the above command succeeds.

## Wire into the app (still required)

1. Generate bindings/keys with `compact compile`.
2. Implement `localSecretKey` witness in a private-state provider; use a fresh high-entropy key and never include it in the browser's public export or backend logs.
3. Connect Lace Midnight and supported `@midnight-ntwrk` SDK versions that match the compiler/toolchain.
4. Use a local devnet/proof server to submit a **successful** policy transaction and confirm its on-chain receipt.
5. Add contract simulator/integration tests: under cap succeeds, over cap fails, duplicate registration fails, public state never contains the secret risk.
6. Archive test output, transaction evidence and network/contract address in `docs/evidence.md` before a Buildathon submission.

The local privacy UI can be tested without a network but is **not** a substitute for these steps.
