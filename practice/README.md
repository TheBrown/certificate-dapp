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