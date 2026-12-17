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
