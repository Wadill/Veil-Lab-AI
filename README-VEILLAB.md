# VeilLab AI 🌙

**Private Strategies. Verifiable Results.**

VeilLab AI is a privacy-first AI-assisted strategy research workspace being developed for the **Midnight Buildathon**. It preserves the existing StrategyLab UI while refocusing the product on safeguarding proprietary strategy inputs and selectively proving compliance with public risk constraints using Midnight's zero-knowledge architecture.

> **Development status:** The current UI works as a Next.js demonstration. It provides strategy editing, illustrative backtest charts and local SHA-256 commitments. **A preliminary Compact contract source file is included but is not yet compiled or deployed. No Midnight ZK proof, wallet connection, real backtesting engine, or on-chain transaction has been verified.** Do not present illustrative results as actual performance.

## Why this exists

Traders and research teams may want to demonstrate that strategies follow risk rules without revealing proprietary signal logic, precise positions, or sensitive portfolios. VeilLab AI targets this use case with explicit private/public boundaries.

## Current frontend features

- Original responsive dark/mint dashboard (design preserved)
- Natural-language strategy drafting (currently demo parser)
- Strategy templates, editable risk controls and illustrative charts
- Sample paper-trading UI (no real executions)
- Privacy Proofs view: local bounded risk-policy check, random-salted SHA-256 commitments, private backup verification, selective sharing and public receipt export
- Visible integration checklist with honest status labels

## Target Midnight feature

**Private risk-compliance proof (source drafted, compilation pending)**: a Compact circuit takes private strategy inputs (for example, a risk percentage) and checks that the value satisfies a public risk policy (for example, maximum 2%). Proof generation happens off chain, and the public ledger verifies a policy-compliance outcome and disclosed commitment without exposing the private value. This is the *planned* proof use case—not a working circuit yet.

**Security boundary:** A hash alone does not demonstrate a policy was followed. It is not a ZK proof. Never send private strategy descriptions or personal balance data to public on-chain storage. Do not transmit confidential user prompts to an AI service without explicit user consent and a suitable privacy policy.

## Stack

| Layer | Current or planned technology |
| --- | --- |
| Frontend | Next.js, TypeScript, React, Tailwind CSS |
| Components/charts | Lucide, Recharts |
| Strategy reasoning (planned) | OpenAI via secure backend |
| Backtesting (planned) | FastAPI, Python, Pandas, NumPy |
| Smart contracts (source drafted; compilation pending) | Midnight Compact |
| Proof interaction (planned) | Midnight.js + compatible proof server |
| Wallet connection (planned) | Midnight DApp Connector / Lace |
| Private state (planned) | User-local encrypted private state |
| Storage (planned) | PostgreSQL for non-sensitive metadata, private user storage for secrets |

**Do not use RainbowKit or wagmi as the Midnight wallet connector.** They were installed for the previous EVM-oriented project, and can be removed *after confirming no other EVM feature needs them*. Follow the official Midnight version compatibility matrix rather than installing arbitrary latest SDK versions.

## Folder layout

```text
strategylab/                 # Existing folder name can stay
├── frontend/
│   └── src/
│       ├── app/
│       └── components/
│           └── veillab-dashboard.tsx
├── backend/                 # Planned strategy/backtest server
├── contracts/               # Compact contract source; compiler / network testing pending
├── README.md
└── ...
```

## Run the frontend

```bash
cd frontend
npm install
npm install lucide-react recharts
npm run dev
```

Visit `http://localhost:3000`. Use the **Privacy Proofs** screen to evaluate a local risk cap, create a salted hash, verify the original private backup, and export a selectively disclosed public receipt. The public receipt is **not** a cryptographically verified policy result; it does **not** create a Midnight proof or on-chain record.

## Buildathon submission requirements

- A **successfully compiling Compact contract** (mandatory technical gate)
- Genuine Midnight functionality with protected state / private inputs
- Passing simulation and unit tests; verified contract/ledger workflow
- Newly developed Midnight-related source licensed **Apache-2.0**
- Public repository with the `midnightntwrk` GitHub repository topic
- README with setup and test directions
- Slide deck, demo/pitch video, and clear description of new work done during the applicable Wave

## Development priorities

1. Compile and test the included private-risk-threshold Compact circuit locally.
2. Integrate browser wallet and proving flow using supported Ledger 9 SDK versions.
3. Surface verified contract result in the existing **Privacy Proofs** panel.
4. Add a genuine Python backtester, replacing all illustrative chart fixtures.
5. Connect authorized AI analysis without exposing private data unintentionally.
6. Capture demo transactions, tests, and documentation for judges.

## References

- [Midnight developer documentation](https://docs.midnight.network/)
- [Install Compact](https://docs.midnight.network/getting-started/installation)
- [Build private smart contracts](https://docs.midnight.network/guides/build-a-private-smart-contract)
- [Midnight Buildathon on AKINDO](https://app.akindo.io/wave-hacks/jaMZjqPOBsLXvjdG?tab=overview)

This is a **work-in-progress project**, not an independently audited trading system. Financial examples are illustrative.

## Update and tests

See `INSTALL_UPDATE.md`, `contracts/README.md`, and `docs/acceptance-checklist.md`. The local policy suite uses `node --experimental-strip-types --test frontend/tests/private-policy.test.mjs` (4 passing cases in the build environment). A full Next.js build and Compact compilation have **not** been independently verified here.
