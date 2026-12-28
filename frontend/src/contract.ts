import type { Address } from "viem";

// Live CertificateRegistry deployed on BNB Smart Chain Testnet (Chain ID 97)
export const CONTRACT_ADDRESS: Address =
  "0x133b6765f8a3951f7a0ce32008d8f4f54fe7c598";

export const BSCSCAN_TESTNET_URL = "https://testnet.bscscan.com";

// ABI of CertificateRegistry.sol (Solidity 0.8.39).
// `as const` lets wagmi/viem infer argument and return types for you.
export const certificateRegistryAbi = [
  {
    type: "function",
    name: "owner",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "address" }],
  },
  {
    type: "function",
    name: "issuerName",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "string" }],
  },
  {
    type: "function",
    name: "certificateCount",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "issue",
    stateMutability: "nonpayable",
    inputs: [
      { name: "certHash", type: "bytes32" },
      { name: "recipientName", type: "string" },
      { name: "course", type: "string" },
    ],
    outputs: [{ name: "id", type: "uint256" }],
  },
  {
    type: "event",
    name: "CertificateIssued",
    inputs: [
      { name: "id", type: "uint256", indexed: true },
      { name: "certHash", type: "bytes32", indexed: true },
      { name: "issuer", type: "address", indexed: true },
      { name: "recipientName", type: "string", indexed: false },
      { name: "course", type: "string", indexed: false },
      { name: "issuedAt", type: "uint256", indexed: false },
    ],
  },
  {
    type: "function",
    name: "verifyById",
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
    type: "function",
    name: "revoke",
    stateMutability: "nonpayable",
    inputs: [
      { name: "id", type: "uint256" },
      { name: "reason", type: "string" },
    ],
    outputs: [],
  },
  {
    type: "event",
    name: "CertificateRevoked",
    inputs: [
      { name: "id", type: "uint256", indexed: true },
      { name: "certHash", type: "bytes32", indexed: true },
      { name: "issuer", type: "address", indexed: true },
      { name: "reason", type: "string", indexed: false },
      { name: "revokedAt", type: "uint256", indexed: false },
    ],
  },
  {
    type: "function",
    name: "verifyByHash",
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
] as const;