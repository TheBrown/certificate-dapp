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