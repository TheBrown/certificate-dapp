# Lesson 8 · Project Solidity, day 5 of 5 (18–22 Dec) · Deploy CertificateRegistry to BSC Testnet & Inspect on BscScan

**Date:** Tue 22 Dec 2026 · **Time:** ~10 minutes of reading, plus a 15–20 minute hands-on step
**Goal by 31 Dec:** a certificate verification dApp on BNB Smart Chain testnet (Solidity contract + React page with wagmi/viem)

Awesome job passing every Remix VM test on `CertificateRegistry.sol` yesterday! Today is the final day of our **Solidity sprint (18–22 Dec)**: we deploy your exact contract to the **live BNB Smart Chain Testnet (Chain ID 97)** using your learning MetaMask wallet (free `tBNB`, zero real funds), inspect it on **Testnet BscScan**, and read it from Node.js with `viem` — setting up the exact bridge into tomorrow's **React frontend (23–27 Dec)**.

---

## Why this matters for your project

Everything you deployed in Lessons 4–7 ran inside **Remix VM** — a private, temporary simulator inside your browser tab. If you refresh the page, the contract disappears.

To let your React frontend (and anyone in the world) verify certificates, your contract needs to live on a **real public blockchain network** with a permanent address (`0x...`). Today we publish `CertificateRegistry.sol` to **BSC Testnet**.

---

## 1. What actually happens when you deploy a contract?

Deploying a smart contract (ການນຳສົ່ງ smart contract ຂຶ້ນ blockchain) is just a special kind of transaction:

- Normal transfer: `from: you`, `to: 0xFriend`, `value: 0.001 tBNB`
- Contract deployment: `from: you`, **`to: null`** (empty!), `data: <compiled bytecode>`

When BSC Testnet validators include that transaction in a block:
1. The EVM creates a brand-new **contract address** (`0x...`).
2. It runs your `constructor()` **one time** — setting `owner = msg.sender` (your MetaMask address) and `issuerName = "Sabaidee Crypto"`.
3. It saves your compiled runtime **bytecode** (ລະຫັດເຄື່ອງ EVM) permanently at that address.

**Analogy:** Testing on Remix VM is like running `npm run dev` on `localhost:3000` — fast and private, but gone when you close your laptop. Deploying to BSC Testnet is like deploying your backend API to a public **staging server**: it gets a permanent public address (`0x...`), its database (on-chain storage) stays online 24/7, and any frontend can query it — while still using fake staging money (`tBNB`) instead of real funds.

> **Immutability reminder (ຄວາມປ່ຽນແປງບໍ່ໄດ້):** Once deployed, a contract's bytecode at that address cannot be edited. If you ever update `CertificateRegistry.sol`, you deploy a *new* copy at a *new* address.

---

## 2. The two things your React app needs: Address + ABI

When your React app (or a Node script) talks to your deployed contract, it needs **two pieces of info**:

```
CertificateRegistry.sol (Solidity 0.8.39)
        │
        ├──► Bytecode ──► Deployed to BSC Testnet ──► Contract Address (0x...)
        │                                               ("WHERE the contract lives")
        │
        └──► ABI (JSON) ──────────────────────────────► Frontend / viem / wagmi
                                                        ("WHAT functions & types it has")
```

1. **Contract Address** (ທີ່ຢູ່ contract, e.g. `0xAbC...123`): tells `viem` *which* contract on Chain ID 97 to call.
2. **ABI — Application Binary Interface** (ອິນເຕີເຟດສື່ສານກັບ contract): a JSON description of every function name, input type, return type, and event. On-chain, the EVM only stores raw hex bytecode — it doesn't store function names like `verifyById`. The ABI lets `viem` translate `verifyById(1n)` into raw EVM bytes and decode the returned `Certificate` struct back into a JavaScript object.

---

## 3. Pre-deploy checklist (Testnet safety & compiler setting)

Before clicking **Deploy** in Remix:
- **Check MetaMask's network:** It MUST say **BNB Smart Chain Testnet** (Chain ID `97`, symbol `tBNB`) — **never** Mainnet (Chain ID `56`, real `BNB`).
- **Compiler version:** `0.8.39` (matching `pragma solidity 0.8.39;` in your `contracts/CertificateRegistry.sol` — no changes to the contract code today).
- **EVM Version tip (important for BSC Testnet):** Solidity `0.8.39`'s default EVM version tracks the latest Ethereum hardfork, which can occasionally emit an opcode BSC Testnet hasn't enabled yet (causing an `invalid opcode` error on deploy). If Remix or MetaMask shows an error during deploy, open **Solidity Compiler → Advanced Configurations → EVM Version**, select **`cancun`** (or `paris`), recompile, and deploy again.

---

## 4. Exact code for today's step

### Contract (unchanged from Lesson 7)
Keep your exact `contracts/CertificateRegistry.sol` (`pragma solidity 0.8.39;`) from Lesson 7.

### Live Testnet Reader: `practice/read-deployed.mjs`
Save this file inside `certificate-dapp/practice/read-deployed.mjs` (where you already installed `viem` in Lesson 1). It connects to BSC Testnet and calls your live contract using its address + ABI:

```javascript
// Lesson 8 practice: read your live deployed CertificateRegistry contract on BNB Smart Chain testnet.
// No wallet, no private key, no gas — pure public read (eth_call).
//
// Run:
//   node read-deployed.mjs 0xYourDeployedContractAddress
//   node read-deployed.mjs 0xYourDeployedContractAddress 0xYourCertHash

import { createPublicClient, http, isAddress, isHex } from "viem";
import { bscTestnet } from "viem/chains";

// Official BSC Testnet RPC (from docs.bnbchain.org; fallback: https://data-seed-prebsc-1-s1.bnbchain.org:8545)
const RPC_URL = "https://bsc-testnet-dataseed.bnbchain.org";

// Minimal ABI for the read functions of CertificateRegistry.sol (Solidity 0.8.39)
const CERTIFICATE_REGISTRY_ABI = [
  {
    name: "owner",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "address" }],
  },
  {
    name: "issuerName",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "string" }],
  },
  {
    name: "certificateCount",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    name: "verifyById",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "id", type: "uint256" }],
    outputs: [
      { name: "valid", type: "bool" },
      { name: "exists", type: "bool" },
      { name: "revoked", type: "bool" },
      {
        name: "cert",
        type: "tuple",
        components: [
          { name: "certHash", type: "bytes32" },
          { name: "recipientName", type: "string" },
          { name: "course", type: "string" },
          { name: "issuedAt", type: "uint256" },
          { name: "revoked", type: "bool" },
          { name: "revokedAt", type: "uint256" },
          { name: "revokeReason", type: "string" },
          { name: "exists", type: "bool" },
        ],
      },
    ],
  },
  {
    name: "verifyByHash",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "certHash", type: "bytes32" }],
    outputs: [
      { name: "valid", type: "bool" },
      { name: "exists", type: "bool" },
      { name: "revoked", type: "bool" },
      { name: "id", type: "uint256" },
      {
        name: "cert",
        type: "tuple",
        components: [
          { name: "certHash", type: "bytes32" },
          { name: "recipientName", type: "string" },
          { name: "course", type: "string" },
          { name: "issuedAt", type: "uint256" },
          { name: "revoked", type: "bool" },
          { name: "revokedAt", type: "uint256" },
          { name: "revokeReason", type: "string" },
          { name: "exists", type: "bool" },
        ],
      },
    ],
  },
];

const contractAddress = process.argv[2];
const optionalHash = process.argv[3];

if (!contractAddress || !isAddress(contractAddress)) {
  console.log("Usage: node read-deployed.mjs <0xContractAddress> [0xCertHash]");
  process.exit(1);
}

const client = createPublicClient({
  chain: bscTestnet,
  transport: http(RPC_URL),
});

const [owner, issuerName, count] = await Promise.all([
  client.readContract({
    address: contractAddress,
    abi: CERTIFICATE_REGISTRY_ABI,
    functionName: "owner",
  }),
  client.readContract({
    address: contractAddress,
    abi: CERTIFICATE_REGISTRY_ABI,
    functionName: "issuerName",
  }),
  client.readContract({
    address: contractAddress,
    abi: CERTIFICATE_REGISTRY_ABI,
    functionName: "certificateCount",
  }),
]);

console.log("=== Live CertificateRegistry on BSC Testnet (Chain ID 97) ===");
console.log("Contract:         ", contractAddress);
console.log("Explorer:         ", `https://testnet.bscscan.com/address/${contractAddress}`);
console.log("Owner:            ", owner);
console.log("Issuer Name:      ", issuerName);
console.log("Certificate Count:", count.toString());

if (count > 0n) {
  const [valid, exists, revoked, cert] = await client.readContract({
    address: contractAddress,
    abi: CERTIFICATE_REGISTRY_ABI,
    functionName: "verifyById",
    args: [1n],
  });

  console.log("\n--- verifyById(1) ---");
  console.log("Status:    ", valid ? "VALID ✅" : revoked ? "REVOKED ⚠️" : "NOT FOUND ❌");
  console.log("Exists:    ", exists, "| Revoked:", revoked);
  console.log("Recipient: ", cert.recipientName);
  console.log("Course:    ", cert.course);
  console.log("Cert Hash: ", cert.certHash);
  console.log("Issued At: ", new Date(Number(cert.issuedAt) * 1000).toISOString());
  if (revoked) {
    console.log("Revoked At:", new Date(Number(cert.revokedAt) * 1000).toISOString());
    console.log("Reason:    ", cert.revokeReason);
  }
} else {
  console.log("\nNo certificates issued yet. Call issue() in Remix first!");
}

if (optionalHash) {
  if (!isHex(optionalHash) || optionalHash.length !== 66) {
    console.log("\nInvalid bytes32 hash (expected 0x + 64 hex chars):", optionalHash);
  } else {
    const [valid, exists, revoked, id, cert] = await client.readContract({
      address: contractAddress,
      abi: CERTIFICATE_REGISTRY_ABI,
      functionName: "verifyByHash",
      args: [optionalHash],
    });
    console.log("\n--- verifyByHash ---");
    console.log("Status:   ", valid ? "VALID ✅" : revoked ? "REVOKED ⚠️" : "NOT FOUND ❌");
    console.log("ID:       ", id.toString());
    if (exists) {
      console.log("Recipient:", cert.recipientName, "| Course:", cert.course);
    }
  }
}
```

---

## 5. Try this (~15–20 minutes, Testnet only)

### Part A — Deploy `CertificateRegistry.sol` to BSC Testnet
1. Open [remix.ethereum.org](https://remix.ethereum.org) and open `contracts/CertificateRegistry.sol`.
2. In **Solidity Compiler**, compile with **`0.8.39`** (if you hit an `invalid opcode` error when deploying, open **Advanced Configurations → EVM Version → `cancun`** and recompile).
3. Open **MetaMask** and make sure the active network is **BNB Smart Chain Testnet** (Chain ID `97`, showing your `tBNB` balance).
4. In Remix's **Deploy & Run Transactions** tab, switch **Environment** from `Remix VM` to **`Injected Provider - MetaMask`**.
   - Approve the MetaMask connection popup if asked.
   - Verify Remix says **`Custom (97) network`** and shows your learning wallet address.
5. Select `CertificateRegistry` in the **Contract** dropdown and click **Deploy**.
6. In the MetaMask confirmation popup, double-check the fee is in **`tBNB`** (not real BNB) and click **Confirm**. Wait ~3–5 seconds for confirmation.
7. Under **Deployed Contracts**, click the **Copy** icon next to your new contract address (`0x...`) and save it in your repo's `README.md` or notes!

### Part B — Issue Certificate #1 & inspect on Testnet BscScan
1. Expand your deployed `CertificateRegistry` in Remix and call **`issue`** (orange write button) with:
   - `certHash`: `0x1111111111111111111111111111111111111111111111111111111111111111` (or any `0x...` hash generated by your `hash-demo.mjs`)
   - `recipientName`: `"Bobby Test"`
   - `course`: `"Web3 Foundations Cohort 1"`
   Confirm the tiny `tBNB` gas fee in MetaMask.
2. Click **`verifyById`** with `1` (blue read button — instant, no MetaMask popup, 0 gas) and check that `valid` is `true`.
3. Open `https://testnet.bscscan.com/address/<YOUR_CONTRACT_ADDRESS>`:
   - On the **Transactions** tab, you'll see two transactions: **`Contract Creation`** and your **`issue`** call.
   - Click the **`issue`** transaction hash → open the **Logs** tab → see your live **`CertificateIssued`** event recorded publicly on-chain!

### Part C — Read your live contract with `viem`
1. Save `practice/read-deployed.mjs` into `certificate-dapp/practice/`.
2. In your terminal inside `certificate-dapp/practice`, run:
   ```bash
   node read-deployed.mjs <YOUR_CONTRACT_ADDRESS>
   ```
3. You should see your `owner` address, `"Sabaidee Crypto"`, `Certificate Count: 1`, and `Status: VALID ✅`.

### ✅ Done when
- `CertificateRegistry` is deployed on **BSC Testnet (Chain ID 97)** and visible on `testnet.bscscan.com`.
- Certificate #1 is issued on-chain and its `CertificateIssued` log shows up on Testnet BscScan.
- `node read-deployed.mjs <YOUR_CONTRACT_ADDRESS>` prints `VALID ✅` directly from BSC Testnet.
- You saved your deployed contract address (reply with it in chat if you'd like me to wire it straight into tomorrow's React setup!).

*(Note: we'll verify the Solidity source code on Testnet BscScan during the 28–31 Dec polish phase so anyone can also read/call it directly from BscScan's "Read/Write Contract" tabs.)*

---

## 6. Quick quiz

1. Why did calling `issue()` open a MetaMask popup and cost a tiny bit of `tBNB`, while calling `verifyById(1)` (both in Remix and in `read-deployed.mjs`) needed no wallet and cost 0 gas?
2. Why does `read-deployed.mjs` (and tomorrow's React frontend) need **both** the contract address and the ABI — couldn't it just use the contract address alone?

<details>
<summary>Tap to check answers</summary>

1. `issue()` **writes** new state to the blockchain (saving the `Certificate` struct and emitting an event), so it must be signed by the owner's wallet (`msg.sender == owner`) and processed by validators, which costs gas (`tBNB`). `verifyById()` is a `view` **read** (`eth_call`): a single RPC node reads the current state locally and returns the answer — no transaction, no signature, no gas.
2. The **contract address** only tells `viem` *where* the contract lives on Chain ID 97. Because the blockchain only stores compiled hex bytecode (not human-readable function names or struct field names), `viem` also needs the **ABI** to know how to encode the call to `verifyById(uint256)` and decode the returned `Certificate` tuple back into readable JavaScript fields.

</details>

---

## 7. KOL angle (for @SabaideeCrypto)

A great beginner post for Lao crypto learners: **"How to check if something is really on-chain (using a Block Explorer)"** — explain that you never have to trust a screenshot of a certificate or transaction. Anyone can paste a contract address or transaction hash into a block explorer like BscScan (ເວັບກວດສອບຂໍ້ມູນເທິງ blockchain) and verify the exact timestamp, issuer wallet, and event logs themselves, for free, with no login required.
