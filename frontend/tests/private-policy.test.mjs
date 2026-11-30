import assert from "node:assert/strict";
import test from "node:test";
import {
  riskToBps, evaluateLocalRisk, createPrivateBackup,
  verifyPrivateBackup, makePublicReceipt,
} from "../src/lib/private-policy.ts";

const draft = {version:1, title:"Test strategy", asset:"BTC/USD", prompt:"SMA crossover 10/30", riskBps:200};

test("converts percent to integer basis points", () => {
  assert.equal(riskToBps(2.75),275);
  assert.throws(() => riskToBps(-1));
});

test("local policy rejects over-limit and invalid values", () => {
  assert.equal(evaluateLocalRisk(200,300),true);
  assert.equal(evaluateLocalRisk(400,300),false);
  assert.throws(() => evaluateLocalRisk(200,0));
});

test("commitment is salted, reproducible, and detects tampering", async () => {
  const a = await createPrivateBackup(draft);
  const b = await createPrivateBackup(draft);
  assert.equal(await verifyPrivateBackup(a),true);
  assert.notEqual(a.digestHex,b.digestHex);
  assert.equal(await verifyPrivateBackup({...a,draft:{...draft,riskBps:250}}),false);
});

test("public receipt omits secret strategy, salt and private risk", async () => {
  const backup = await createPrivateBackup(draft);
  const receipt = makePublicReceipt(backup,300,false);
  const serialized = JSON.stringify(receipt);
  assert.equal(receipt.claimedPass,true);
  assert.equal(receipt.verification,"unverified-local-claim");
  assert.equal("saltHex" in receipt,false);
  assert.equal("prompt" in receipt,false);
  assert.equal("riskBps" in receipt,false);
  assert.equal(serialized.includes("SMA crossover"),false);
});
