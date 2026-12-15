// See how keccak256 fingerprints work. Run: node hash-demo.mjs
import { keccak256, stringToHex } from "viem";
import { readFileSync } from "node:fs";

const samples = [
  "Sabaidee",
  "sabaidee", // only the first letter changed case
  "Bobby | ReactJS Basics | 2026-12-15", // example certificate data
  "Bobby | ReactJS Basics | 2026-12-16", // same certificate, one digit changed
];

for (const text of samples) {
  console.log(JSON.stringify(text).padEnd(42), keccak256(stringToHex(text)));
}

// Optional: hash a whole file, e.g.  node hash-demo.mjs certificate.pdf
const file = process.argv[2];

if (file) {
  console.log("\nFile:", file);
  console.log("keccak256:", keccak256(new Uint8Array(readFileSync(file))));
}
