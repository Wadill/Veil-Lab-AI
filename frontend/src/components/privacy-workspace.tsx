"use client";

import { useState } from "react";
import { CheckCircle2, CircleHelp, Download, Fingerprint, LockKeyhole, ShieldCheck, ShieldX } from "lucide-react";
import {
  createPrivateBackup, evaluateLocalRisk, makePublicReceipt,
  riskToBps, verifyPrivateBackup,
  type PrivateBackup,
} from "../lib/private-policy";

type Props = { name: string; prompt: string; asset: string; riskPercent: string; onEdit: () => void };

function downloadJson(filename: string, value: unknown) {
  const blob = new Blob([JSON.stringify(value, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 200);
}

export default function PrivacyWorkspace({ name, prompt, asset, riskPercent, onEdit }: Props) {
  const [maxPercent, setMaxPercent] = useState("3");
  const [backup, setBackup] = useState<PrivateBackup | null>(null);
  const [discloseAsset, setDiscloseAsset] = useState(false);
  const [verified, setVerified] = useState<null | boolean>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  let riskBps: number | null = null;
  let maxBps: number | null = null;
  let policy: boolean | null = null;
  try {
    riskBps = riskToBps(Number(riskPercent));
    maxBps = riskToBps(Number(maxPercent));
    policy = evaluateLocalRisk(riskBps, maxBps);
  } catch { /* show validation message below */ }

  async function create() {
    if (riskBps === null || maxBps === null || maxBps < 1 || !prompt.trim()) {
      setMessage("Enter a valid private risk value, public risk cap, and strategy description.");
      return;
    }
    setBusy(true);
    try {
      const value = await createPrivateBackup({ version: 1, title: name, asset, prompt, riskBps });
      setBackup(value); setVerified(null);
      setMessage("A local commitment was created. This is not a Midnight ZK proof.");
    } catch (e) { setMessage(e instanceof Error ? e.message : "Unable to generate commitment."); }
    finally { setBusy(false); }
  }

  async function verify() {
    if (!backup) return;
    try {
      setVerified(await verifyPrivateBackup(backup));
      setMessage("Checked the local hash against the saved original draft. This is not on-chain verification.");
    } catch (e) { setVerified(false); setMessage(e instanceof Error ? e.message : "Verification failed."); }
  }

  const draftChanged = backup !== null && (
    backup.draft.prompt !== prompt || backup.draft.title !== name ||
    backup.draft.asset !== asset || backup.draft.riskBps !== riskBps
  );

  return <div className="settings-layout">
    <section className="panel">
      <div className="panel-header"><div><h3><LockKeyhole size={18} className="mint-icon"/> Private risk policy</h3><p>Inspect a local policy without sending your trading rules to a server.</p></div><span className="demo-label">LOCAL-ONLY</span></div>
      <div className="warning-strip"><CircleHelp size={18}/><span><b>Not a Midnight proof.</b> The local check and SHA-256 commitment cannot independently demonstrate compliance. Genuine privacy proofs require a compiled Compact contract, proof server, wallet, and confirmed transaction.</span></div>
      <div className="rule-line"><span>Private strategy</span><strong>{name || "Untitled"}</strong></div>
      <div className="rule-line"><span>Private asset</span><strong>{asset}</strong></div>
      <label className="field-label privacy-field" htmlFor="public-max-risk">Public maximum risk per trade (%)</label>
      <input id="public-max-risk" className="input-field" type="number" min="0.01" max="100" step="0.01" value={maxPercent} onChange={e => {setMaxPercent(e.target.value);setVerified(null);}}/>
      <div className="rule-line"><span>Private risk value</span><strong>From strategy editor — not included in public receipt</strong></div>
      <div className="privacy-result" aria-live="polite">
        {policy === null || maxBps === null || maxBps < 1 ? <span className="negative">Enter a valid public cap (0.01–100%).</span> :
          policy ? <span className="positive"><CheckCircle2 size={17}/> Local policy check: PASS</span> :
          <span className="negative"><ShieldX size={17}/> Local policy check: FAIL</span>}
        <small>Checks supplied numbers only. It does not independently verify a strategy or prove execution.</small>
      </div>
      <div className="editor-actions">
        <button className="subtle-button" onClick={onEdit}>Edit private strategy</button>
        <button className="primary-button" onClick={create} disabled={busy || policy === null}><Fingerprint size={17}/> {busy ? "Hashing..." : "Create new commitment"}</button>
      </div>
      {message && <p role="status" className="privacy-message">{message}</p>}
      {backup && <div className="privacy-commitment">
        <strong>SHA-256 commitment (not on-chain)</strong>
        <code>{backup.digestHex}</code>
        <div className="privacy-status">
          <span>Created {new Date(backup.createdAt).toLocaleString()}</span>
          <span>{draftChanged ? "Draft changed — regenerate" : "Original draft unchanged"}</span>
        </div>
        <div className="editor-actions">
          <button className="subtle-button" onClick={verify}><ShieldCheck size={16}/> Verify local backup</button>
          <button className="subtle-button" onClick={() => downloadJson("veillab-private-backup.json", backup)}><Download size={16}/> Export PRIVATE backup</button>
        </div>
        {verified !== null && <p className={verified ? "positive privacy-message" : "negative privacy-message"}>{verified ? "Local hash verification passed." : "Local hash verification failed."}</p>}
        <p className="privacy-small"><b>Keep the private backup secret.</b> It contains the original strategy, risk value, and salt. Never upload it as a public proof.</p>
      </div>}
    </section>
    <aside className="panel">
      <h3>Selective disclosure</h3>
      <p className="setting-description">Choose what goes into a shareable receipt. It will not contain the raw strategy, salt, or private risk value.</p>
      <label className="privacy-checkbox"><input type="checkbox" checked={discloseAsset} onChange={e => setDiscloseAsset(e.target.checked)}/> Reveal asset symbol in receipt</label>
      <div className="rule-line"><span>Always included</span><strong>Hash, public cap, claimed result</strong></div>
      <div className="rule-line"><span>Never included</span><strong>Strategy rules, private risk, salt</strong></div>
      <button className="primary-button privacy-export" disabled={!backup || maxBps === null || maxBps < 1 || draftChanged} onClick={() => { if(backup && maxBps !== null) downloadJson("veillab-public-receipt.json", makePublicReceipt(backup, maxBps, discloseAsset)); }}><Download size={16}/> Export public receipt</button>
      <p className="privacy-small">The exported receipt is an <b>unverified local claim</b>. Anyone can read it, but they cannot independently prove compliance from it.</p>
      <div className="form-divider"/>
      <h3>Midnight build status</h3>
      <div className="setting-row"><div><strong>Compact contract source</strong><small>Included separately in this update</small></div><span className="settings-chip">Source</span></div>
      <div className="setting-row"><div><strong>Compact compilation &amp; tests</strong><small>Run in WSL2 with the supported toolchain</small></div><span className="settings-chip disconnected">Not verified</span></div>
      <div className="setting-row"><div><strong>Wallet and transaction</strong><small>Requires Midnight.js and live network setup</small></div><span className="settings-chip disconnected">Not connected</span></div>
      <div className="setting-row"><div><strong>Zero-knowledge proof</strong><small>Requires real prover and verifier workflow</small></div><span className="settings-chip disconnected">Not generated</span></div>
      <div className="info-note"><ShieldCheck size={18}/><span>Keep a clear distinction between an offline demonstration and a real Midnight verification.</span></div>
    </aside>
  </div>;
}
