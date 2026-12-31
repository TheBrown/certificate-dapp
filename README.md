# Certificate dApp

A certificate verification dApp on **BNB Smart Chain testnet**, built while learning Web3 as a React developer.

An issuer registers a certificate's **keccak256 hash** (its "fingerprint") on-chain. Anyone can later hash a certificate and check whether it matches a valid, non-revoked record. The PDF itself never goes on-chain.

> Learning project, testnet only. Not for production use.

## Roadmap

- [x] Lesson 1: hashing with keccak256 (`practice/hash-demo.mjs`)
- [ ] Wallets and MetaMask, BSC testnet setup
- [ ] Solidity certificate contract (issue, verify, revoke)
- [ ] React frontend with wagmi and viem
- [ ] Deploy and demo

## Try the hash demo

```bash
cd practice
npm install
node hash-demo.mjs
node hash-demo.mjs path/to/file.pdf   # hash any file
```

## Tech

Solidity, BNB Smart Chain testnet, React, wagmi, viem, Node.js

## Author

Built by [@SabaideeCrypto](https://x.com/SabaideeCrypto), an independent creator from Laos.

# Certificate Verification dApp

An educational dApp (decentralized app) for issuing, revoking, and verifying certificates on BNB Smart Chain Testnet. Anyone can verify a certificate without a wallet. Only the contract owner can issue or revoke certificates.

**Testnet only:** use test BNB and sample data. This is not an official accredited certification service.

## Deployed contract

| Item | Value |
|---|---|
| Network | BNB Smart Chain Testnet, Chain ID 97 |
| Contract | [0x133b6765f8a3951f7a0ce32008d8f4f54fe7c598 on testnet BscScan](https://testnet.bscscan.com/address/0x133b6765f8a3951f7a0ce32008d8f4f54fe7c598) |
| Source on Sourcify | [CertificateRegistry](https://repo.sourcify.dev/97/0x133b6765f8a3951f7a0ce32008d8f4f54fe7c598) (exact match) |
| Compiler | Solidity 0.8.39+commit.ce47f2c8 |
| Compiler settings | Optimizer disabled, compiler default EVM version |

## How it works

- The React frontend calculates a keccak256 hash of the certificate text or file in the browser. The file itself is not uploaded.
- `issue` stores that hash with the recipient name, course, and issuance time.
- `revoke` marks a certificate as revoked and keeps its history.
- `verifyById` and `verifyByHash` return the data the frontend displays as **VALID**, **REVOKED**, or **NOT FOUND**.
- Names, courses, and revocation reasons are public and permanent on-chain. Do not enter private information.

Looking up an ID shows the stored record. To check that a specific file matches, calculate that file's keccak256 hash and verify by hash.

## Tech stack and files

- Solidity smart contract: `contracts/CertificateRegistry.sol`
- React, TypeScript, Vite, wagmi, and viem frontend: `frontend/`
- Contract address and ABI: `frontend/src/contract.ts`

## Run locally

Start from the project root on your computer:

```bash
cd frontend
npm ci
npm run dev
```

Open the local URL shown in the terminal (usually http://localhost:5173). Connect MetaMask on BSC Testnet only when issuing or revoking.

## Build

From the `frontend` folder:

```bash
npm run build
```

The production files are written to `frontend/dist`.

For educational purposes only, not financial advice.

## Live demo

- Website: https://cert.saleumsack.com
- Verified contract (BSC Testnet): https://testnet.bscscan.com/address/0x133b6765f8a3951f7a0ce32008d8f4f54fe7c598#code

Testnet only. No real funds.