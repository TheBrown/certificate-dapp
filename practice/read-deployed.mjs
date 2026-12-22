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
