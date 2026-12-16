# Lesson 2 · Project foundations, day 2 of 17 · Keys, wallets and seed phrase safety: set up MetaMask

**Date:** Wed 16 Dec 2026 · **Time:** about 10 minutes of reading, plus a 15-minute hands-on step
**Goal by 31 Dec:** a certificate verification dApp on BNB Smart Chain testnet (Solidity contract + React page with wagmi/viem)
**Where you are:** Lesson 1 (hashing) is done ✅. Today you get the wallet that will be the **issuer** of your certificates.

## Why this matters for your project

Your contract will have one special account: the **owner** (issuer). Only that account can issue or revoke certificates. Everyone else can only verify. To *be* that account, you need a wallet that can sign transactions, and that's what MetaMask is. From the React page, wagmi will ask MetaMask to sign for you.

## Private key, public key, address

Every blockchain account is built from a pair of keys:

1. **Private key** (ກະແຈສ່ວນຕົວ): a secret 256-bit number, written as 64 hex characters after `0x`. Whoever has it controls the account. It is used to **sign** transactions, which proves "this account approved this".
2. **Public key** (ກະແຈສາທາລະນະ): calculated from the private key. Easy to go one way, practically impossible to go back.
3. **Address** (ທີ່ຢູ່ກະເປົາ): the last 20 bytes of the keccak256 hash of the public key (the same keccak256 from Lesson 1), written as `0x` + 40 hex characters, like `0x6C42…3c87`. This is what people see, and it's safe to share.

```
 seed phrase (12 words)
        │  derives
        ▼
 private key  ──▶  public key  ──keccak256, keep last 20 bytes──▶  address 0x6C42…3c87
   SECRET            (internal)                                     PUBLIC, share freely
   signs transactions                                               receives funds,
                                                                    shown as contract owner
```

**Analogy:** think of your address as your email address and your private key as the password. Anyone can send to your email address, but only the person with the password can send *from* it. On a blockchain, "sending from" an account means signing with its private key.

## Seed phrase (Secret Recovery Phrase)

A **seed phrase** (ຄຳກູ້ຄືນກະເປົາ / seed phrase) is a list of words, 12 in MetaMask, that your wallet creates when you set it up. All of your accounts and their private keys are derived from it. So:

- The same seed phrase always rebuilds the same accounts, in the same order. That's how you restore a wallet on a new device.
- **Whoever has the seed phrase controls every account in that wallet.** MetaMask says it cannot recover your wallet for you if you lose it.
- The **password** you set in MetaMask is different: it only unlocks MetaMask on that one device. If you forget the password, the seed phrase restores the wallet.

**Analogy:** the seed phrase is the master key of a building. Each private key is a key to one room, and each address is a room number on the door.

### Seed phrase safety rules (from MetaMask's own guidance)

- ✅ Write it down on paper, in the same order, and keep it somewhere safe and offline.
- ❌ Never store it in a screenshot, photo, notes app, cloud drive, email or chat.
- ❌ Never give it to anyone, even someone claiming to be support. MetaMask says it will never ask for it.
- ❌ Never type it into a website, a form, or a script. Today we'll only use a throwaway one the script creates itself.

> For this project, make a **separate wallet used only for learning and testnet**. Never put real funds in it. If you already use MetaMask with real funds, you can still add a new account, but a fresh wallet keeps practice completely separate.

## Try this (about 15 minutes)

### Part A: see the chain from seed phrase to address (about 5 minutes)

In your practice folder from Lesson 1 (viem is already installed there), create `wallet-demo.mjs`:

```js
// Lesson 2 practice: how a seed phrase becomes keys and an address.
// Run:  node wallet-demo.mjs
// Demo only: this script makes a NEW random throwaway wallet every time.
// Never paste your real MetaMask seed phrase or private key into any script, file or chat.
import { generateMnemonic, english, mnemonicToAccount, privateKeyToAccount } from "viem/accounts";

// 1. A seed phrase (Secret Recovery Phrase): 12 words
const mnemonic = generateMnemonic(english);
console.log("Seed phrase:   ", mnemonic);

// 2. Account #1 derived from it (index 0), the same way MetaMask does
const account1 = mnemonicToAccount(mnemonic);
console.log("Account #1:    ", account1.address);

// 3. The same seed phrase always gives the same accounts
console.log("Again:         ", mnemonicToAccount(mnemonic).address);

// 4. Account #2 from the same seed phrase (index 1)
console.log("Account #2:    ", mnemonicToAccount(mnemonic, { addressIndex: 1 }).address);

// 5. Account #1's private key, and the address it controls
const privateKey = account1.getHdKey().privateKey;
const pkHex = "0x" + Buffer.from(privateKey).toString("hex");
console.log("Private key #1:", pkHex);
console.log("From that key: ", privateKeyToAccount(pkHex).address, "(same as Account #1)");
```

Run it:

```bash
node wallet-demo.mjs
```

Example output (checked with viem 2.58.13; yours will be different because the seed is random, and it changes every run):

```
Seed phrase:    disorder zebra lazy … hospital mirror   (12 words, shortened)
Account #1:     0x6C429938EDE4e22669FCa2de8F63028975b53c87
Again:          0x6C429938EDE4e22669FCa2de8F63028975b53c87
Account #2:     0x2940e9000E27Ccf89eE821CCBe5790409CEA459c
Private key #1: 0x6377…1f4f   (shortened)
From that key:  0x6C429938EDE4e22669FCa2de8F63028975b53c87 (same as Account #1)
```

Notice three things: the same seed gives the same address twice, one seed gives several different accounts, and the private key leads to the same address as the seed. This throwaway wallet is never funded, so it's fine to see it on screen. Don't commit its output to GitHub out of habit, though.

### Part B: install MetaMask (about 10 minutes)

1. Go to the official download page, **https://metamask.io/download** (it also points to metamask.com/download), choose your browser, and add the extension from your browser's official web store. Don't install MetaMask from ads or other download sites; fake copies exist that steal seed phrases.
2. Pin the fox icon to your toolbar and open it.
3. Choose to create a new wallet **with a Secret Recovery Phrase** (rather than a Google/Apple login), so you can see the 12 words yourself.
4. Set a password for this device.
5. When the 12 words appear, write them on paper, in order. Don't screenshot them.
6. Confirm the words when asked, then look at your first account: you'll see an address starting with `0x`.

**✅ Done when:** `node wallet-demo.mjs` shows "Again" and "From that key" matching "Account #1", and MetaMask is installed with a learning wallet whose seed phrase is written on paper. You can share your MetaMask **address** with me if you like; never share the seed phrase or private key.

## Quick quiz

1. A "support agent" messages you and asks for your 12-word seed phrase to "verify your wallet". What do you do, and why?
2. In your certificate dApp, which of these is safe to show publicly: the issuer's address, its private key, or its seed phrase? And why does the contract care about the issuer's address?

## KOL angle

For Lao beginners, say: "seed phrase ຄືກະແຈແມ່ຂອງກະເປົາ. ໃຜໄດ້ 12 ຄຳນີ້ ໄດ້ກະເປົາເຈົ້າໝົດ. ບໍ່ໃຫ້ໃຜເດັດຂາດ, ເຖິງຈະບອກວ່າເປັນ support ກໍຕາມ." Then add that the address (`0x…`) is fine to share, like a bank account number.

---

### Quiz answers

1. Refuse and don't reply with anything secret. The seed phrase gives full control of every account in the wallet, and real support teams (MetaMask, Binance) say they never ask for it. A request like that is a scam.
2. Only the **address** is safe to show. The private key and seed phrase are secrets. The contract cares about the address because it records the owner's address and, when a transaction arrives, checks that it was signed by that owner's private key (`msg.sender` is the owner). That's how "only the issuer can issue or revoke" will work, which we'll write in Solidity from 18 Dec.

### Coming up

- **17 Dec:** what a smart contract is, gas and testnets; add BNB Smart Chain testnet (chain ID 97) to MetaMask and get test BNB from the official faucet (https://www.bnbchain.org/en/testnet-faucet).
- **18 Dec onwards:** Solidity and the certificate contract in Remix.
