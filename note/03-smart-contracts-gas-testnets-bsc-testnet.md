# Lesson 3 · Project foundations, day 3 of 3 · Smart contracts, gas and testnets: add BSC testnet and get test BNB

**Date:** Thu 17 Dec 2026 · **Time:** about 10 minutes of reading, plus a 15–20 minute hands-on step
**Goal by 31 Dec:** a certificate verification dApp on BNB Smart Chain testnet (Solidity contract + React page with wagmi/viem)
**Where you are:** Lesson 1 (hashing) ✅ and Lesson 2 (keys, wallets, MetaMask) ✅. Today you connect your learning wallet to the test network where your contract will live. Solidity starts tomorrow (18 Dec).

## Why this matters for your project

Your certificate contract is a **smart contract**. Deploying it, and every `issue()` or `revoke()` call later, is a transaction that costs **gas**. You'll do all of that on a **testnet**, so mistakes cost nothing. By the end of today your MetaMask will be on BNB Smart Chain testnet with some test BNB, ready to deploy on 18–22 Dec.

## 1. What is a smart contract?

A **smart contract** (ສັນຍາອັດສະລິຍະ / smart contract) is a program stored on the blockchain at its own address (it starts with `0x`, like a wallet address). It has:

- **Code**: functions anyone can call, such as `issue()`, `revoke()` and `verify()`.
- **Storage**: data it keeps, such as the list of registered certificate hashes.
- **Rules**: for example, "only the owner can issue". The network enforces these rules for every call.

Once deployed, the code can't be edited. Everyone sees the same code and the same stored data, and nobody, not even the deployer, can quietly change the records.

There are two kinds of calls:

| Call | Changes data? | Costs gas? | In your project |
|---|---|---|---|
| **Read** (e.g. `verify()`) | No | No | Anyone checks a certificate for free |
| **Write** (e.g. `issue()`, `revoke()`, or deploying) | Yes | Yes, paid by the sender | Only the owner issues or revokes |

**Analogy:** a smart contract is like a vending machine. You put in the right input, the machine follows its built-in rules, and out comes the result. There's no shopkeeper who can decide to change the rules halfway. Reading the price on the machine is free; buying something costs money (gas).

## 2. Accounts: wallets vs contracts

On an EVM chain like BNB Smart Chain there are two kinds of accounts, and both have a `0x` address:

- **Externally owned account (wallet)**: controlled by a private key (Lesson 2). It can start transactions. Your MetaMask learning wallet is one.
- **Contract account**: controlled by its code. It only acts when someone calls it.

Later, when your contract is deployed, testnet BscScan will show it as a "Contract" with its own address.

## 3. Gas: paying for computation

**Gas** (ຄ່າທຳນຽມ / gas) measures how much work a transaction makes the network do. You pay **gas used × gas price**:

- **Gas used** depends on what the transaction does. A plain tBNB transfer always uses **21,000** gas. Calling `issue()` will use more, because it writes data to storage.
- **Gas price** is set by network demand and measured in **gwei** (1 BNB = 1,000,000,000 gwei).

```
 fee = gas used × gas price

 plain transfer:  21,000 gas × 0.1 gwei  =  2,100 gwei  =  0.0000021 tBNB
```

(0.1 gwei was the gas price on BSC testnet when this lesson was checked on 17 Dec 2026. It changes over time.)

If a transaction fails (for example, someone who isn't the owner calls `issue()`), the change is **reverted**, but the gas already used is still paid. Gas also stops programs that would run forever, because every step costs something.

**Analogy:** gas is like fuel for a delivery motorbike. A short trip uses a little fuel; a longer trip uses more. If the delivery fails, you still paid for the fuel you burned.

## 4. Testnets: a copy of the network for practice

A **testnet** (ເຄືອຂ່າຍທົດສອບ / testnet) is a separate blockchain that works like the real one (**mainnet**) but uses tokens with **no real value**. BNB Chain's docs say testnet BNB (tBNB) "holds no financial value". You get tBNB for free from a **faucet**.

| | BNB Smart Chain testnet | BNB Smart Chain mainnet |
|---|---|---|
| Chain ID | **97** | 56 |
| Token | tBNB (no real value) | BNB |
| Explorer | https://testnet.bscscan.com | https://bscscan.com |
| Use in this project | Everything, until 31 Dec | Not used |

The **chain ID** tells wallets and apps which network they're talking to, so a testnet transaction can't be replayed on mainnet. Always check that MetaMask shows the testnet before you sign anything in this project.

```
 your MetaMask (learning wallet)
        │  RPC URL
        ▼
 BSC testnet node ──▶ validators add your transaction to a block
        │
        ▼
 testnet BscScan: anyone can look up the transaction hash, the block, and later your contract
```

## Try this (about 15–20 minutes)

### Part A: read the testnet from code (about 5 minutes)

In `certificate-dapp/practice` (where viem is already installed), create `chain-demo.mjs`:

```js
// Lesson 3 practice: read public data from BNB Smart Chain testnet. No wallet, no keys, no transaction.
// Run:  node chain-demo.mjs            (network info)
//       node chain-demo.mjs 0xYourAddress   (also shows that address's tBNB balance)
import { createPublicClient, http, formatEther, formatGwei, isAddress, keccak256, stringToHex } from "viem";
import { bscTestnet } from "viem/chains";

// viem's built-in default RPC for BSC testnet may not respond, so we use the official endpoint from docs.bnbchain.org
const RPC_URL = "https://bsc-testnet-dataseed.bnbchain.org";
const client = createPublicClient({ chain: bscTestnet, transport: http(RPC_URL) });

const chainId = await client.getChainId();
const blockNumber = await client.getBlockNumber();
const block = await client.getBlock({ blockNumber });
const gasPrice = await client.getGasPrice();

console.log("RPC:              ", RPC_URL);
console.log("Chain ID:         ", chainId, chainId === 97 ? "(BSC testnet ✅)" : "(not BSC testnet!)");
console.log("Latest block:     ", blockNumber.toString());
console.log("Block hash:       ", block.hash);
console.log("Parent block hash:", block.parentHash);
console.log("Transactions in it:", block.transactions.length);
console.log("Gas price:        ", formatGwei(gasPrice), "gwei");

const transferFee = 21000n * gasPrice; // a plain tBNB transfer always uses 21,000 gas
console.log("Fee for a plain transfer (21,000 gas):", formatEther(transferFee), "tBNB");

// Same keccak256 fingerprint idea as Lesson 1, now applied to a certificate's data
console.log("Example certificate hash:", keccak256(stringToHex("Bobby | ReactJS Basics | 2026-12-17")));

const address = process.argv[2];
if (address) {
  if (!isAddress(address)) {
    console.log("\nNot a valid address:", address, "(expected 0x followed by 40 hex characters)");
  } else {
    const balance = await client.getBalance({ address });
    console.log("\nBalance of", address + ":", formatEther(balance), "tBNB");
    console.log("Explorer:", "https://testnet.bscscan.com/address/" + address);
  }
}
```

Run it, then run it again with your MetaMask learning-wallet **address** (the address is public and safe to share):

```bash
node chain-demo.mjs
node chain-demo.mjs 0xYourMetaMaskAddress
```

Example output (checked with viem 2.58.14 on Node 24; block number and hashes change every few seconds):

```
RPC:               https://bsc-testnet-dataseed.bnbchain.org
Chain ID:          97 (BSC testnet ✅)
Latest block:      148946641
Block hash:        0xbddc166ff67c5d16fbb71fa308495abd734dba53b7abe21fae682726de068a98
Parent block hash: 0x99a85432f7b2ef3aa6e202046a7ec4a931e3bbd9618240e5f521c99f370162a8
Transactions in it: 67
Gas price:         0.1 gwei
Fee for a plain transfer (21,000 gas): 0.0000021 tBNB
Example certificate hash: 0xdb6942a942287d3875a190908ef275960db636c057539784e6ccbb82c32301bf

Balance of 0x6C42…3c87: 0 tBNB
```

Two things to notice:
- Each block stores the **parent block hash**, the hash of the block before it. That's the "chain" in blockchain: change an old block and every later hash stops matching.
- The script never asks for a private key or seed phrase. Reading public data needs no wallet. In the frontend, wagmi's read hooks work the same way.

> Why set the RPC by hand? viem's built-in default BSC testnet RPC (`https://data-seed-prebsc-1-s1.bnbchain.org:8545`) did not respond when checked today, so the script uses the official `https://bsc-testnet-dataseed.bnbchain.org` from docs.bnbchain.org.

### Part B: add BSC testnet to MetaMask (about 5 minutes)

1. Open MetaMask and click the network selector at the top.
2. Choose to add a network, then **add a network manually**.
3. Enter these values (from docs.bnbchain.org, RPC checked today):

| Field | Value |
|---|---|
| Network name | BSC Testnet |
| RPC URL | `https://bsc-testnet-dataseed.bnbchain.org` |
| Chain ID | `97` |
| Currency symbol | `tBNB` |
| Block explorer URL | `https://testnet.bscscan.com` |

4. Save, then switch to **BSC Testnet**. Your balance should show **0 tBNB**.

MetaMask labels and menus change between versions, so look for "add network manually" rather than an exact path.

### Part C: get test BNB and send one test transaction (about 10 minutes)

1. Copy your learning wallet address from MetaMask.
2. Open the official faucet: **https://www.bnbchain.org/en/testnet-faucet**, paste the address, choose tBNB and request it. The faucet allows one request per 24 hours.
   - ⚠️ **Heads-up:** today the official faucet page says "**0.002 BNB on BSC Mainnet is needed** for test funding", and it rejects an address that has less. Your learning wallet probably has no mainnet BNB.
   - If that happens, **don't buy BNB for this**. BNB Chain's faucet docs list another official route: ask for tBNB through the official BNB Chain Discord (support ticket) or the official Telegram support bot **@bnbchain_official_bot**, with a message like `I would like to get tBNB to my wallet 0x...`. The docs say each user can get up to 0.3 tBNB per day this way. Nobody official will ever ask for your seed phrase.
   - The third-party faucets listed in the docs (QuickNode, Chainstack) also ask for a mainnet balance, so they won't help a fresh wallet either.
3. When tBNB arrives, check the balance in MetaMask, or run `node chain-demo.mjs 0xYourMetaMaskAddress` again.
4. Send a tiny test transaction to see gas for real: in MetaMask, send **0.001 tBNB** to any address you control, for example back to yourself or to a second account in the same wallet (Account #2 from Lesson 2). Before you confirm, MetaMask shows the estimated **network fee**.
5. Open the transaction in MetaMask's activity list and view it on **testnet.bscscan.com**. Look at the **transaction hash**, **block**, **gas used** (21,000 for a plain transfer) and **transaction fee**.

**✅ Done when:** `node chain-demo.mjs` prints `Chain ID: 97 (BSC testnet ✅)`, MetaMask is on BSC Testnet, and (once tBNB arrives) you've sent one test transaction and found its gas used on testnet BscScan. If the faucet blocks you today, finishing Parts A and B is fine; tell me and we'll sort out tBNB before the deploy step.

## Quick quiz

1. A visitor to your dApp checks a certificate with `verify()`, and it costs them nothing. The issuer calls `issue()` and pays a small fee. Why the difference?
2. Why will you deploy your certificate contract to chain ID 97 instead of chain ID 56?

## KOL angle

For Lao beginners, say: "testnet ຄືສະໜາມຊ້ອມ. ເງິນໃນນັ້ນບໍ່ມີມູນຄ່າແທ້, ເຮັດຜິດກໍບໍ່ເສຍຫຍັງ. ນັກພັດທະນາທົດລອງຢູ່ testnet ກ່ອນ, ແລ້ວຈຶ່ງໄປໃຊ້ mainnet." Then show a testnet BscScan transaction and point at "gas used".

---

### Quiz answers

1. `verify()` only **reads** stored data, and reading doesn't change the blockchain, so it's free. `issue()` **writes** new data (the certificate hash and details) that every node must store and agree on, so it's a transaction and costs gas.
2. Chain ID **97** is BSC **testnet**, where tBNB has no real value, so deploying and testing cost nothing and mistakes are harmless. Chain ID **56** is **mainnet**, where fees are paid in real BNB. This project stays on testnet.

### Coming up

- **18 Dec:** Solidity basics: your first contract in Remix (the browser IDE), state variables, functions, and `msg.sender`.
- **19–22 Dec:** structs, mappings, events, `onlyOwner`, then `issue` / `revoke` / `verify`, deploy to BSC testnet and view it on testnet BscScan.

### Sources checked on 17 Dec 2026

- docs.bnbchain.org: JSON-RPC endpoints (BSC testnet chain ID 97, `https://bsc-testnet-dataseed.bnbchain.org`), wallet configuration (symbol tBNB, explorer https://testnet.bscscan.com/), faucet page (Discord/Telegram route, 0.3 tBNB per day).
- bnbchain.org/en/testnet-faucet: one request per 24 hours; "0.002 BNB on BSC Mainnet is needed for test funding"; tBNB holds no financial value.
