# Web3 Lesson 9 · React Frontend Setup & Connect Wallet with wagmi v3

**Module / Project step:** React Frontend — Day 1 of 5 (23–27 Dec)  
**Target:** Build the Vite + React + TypeScript frontend for your live `CertificateRegistry` contract (`0x133b6765f8a3951f7a0ce32008d8f4f54fe7c598` on BNB Smart Chain Testnet, Chain ID `97`) and wire up MetaMask wallet connection + network checking.  
**Reading time:** ~10 minutes · **Hands-on:** ~15–20 minutes (testnet only, zero gas spent today)

---

## 1. Plain-English Explanation (You Already Know 80% of This!)

Yesterday you deployed `CertificateRegistry.sol` to BNB Smart Chain Testnet and proved you could read it from Node.js with `viem`. Today we move into your home turf: **ReactJS**.

In a normal Web2 React app, you usually wrap your app in an `AuthProvider` (React Context) and maybe `QueryClientProvider` (TanStack Query) to manage login state and server requests.

In Web3 React, **`wagmi`** is literally that same pattern:
- **`viem`** is the low-level engine (like `fetch` or `axios`) that talks JSON-RPC to the blockchain node.
- **`@tanstack/react-query`** caches blockchain reads, tracks loading/error states, and avoids duplicate RPC calls.
- **`wagmi`** gives you clean React hooks (`useConnection`, `useConnect`, `useDisconnect`, `useSwitchChain`, `useReadContract`, `useWriteContract`) on top of `viem` and React Query.

### Simple Analogy
Think of **Connect Wallet (ເຊື່ອມຕໍ່ກະເປົາ)** like **showing your ID badge at the front desk**:
- Showing your badge lets the app see *who you are* (your public address) and *which building/network you're in* (Chain ID `97`).
- It does **not** give the app your private key or permission to spend your money.
- Whenever the app wants to *write* something on-chain (like `issue()` or `revoke()`), MetaMask pops up and asks you to **sign (ເຊັນທຸລະກຳ)** that specific action.
- And for **public verification (ການກວດສອບໃບຢັ້ງຢືນ)**, visitors don't even need a wallet — `wagmi` reads straight from the public BSC Testnet RPC for free!

```text
┌──────────────────────────────────────────────────────────┐
│                 React App (Vite + TS)                    │
│  <WagmiProvider> + <QueryClientProvider>                 │
│     ├─ WalletBar  (useConnection, useConnect,            │
│     │              useDisconnect, useSwitchChain)        │
│     └─ App        (tomorrow: Verify + Issue + Revoke)    │
└───────────────┬──────────────────────────┬───────────────┘
                │ Free reads (eth_call)    │ Signed writes (gas)
                ▼                          ▼
   BSC Testnet Public RPC           MetaMask (Injected)
   bsc-testnet-dataseed...          Private key stays in wallet
                │                          │
                └──────────┬───────────────┘
                           ▼
        CertificateRegistry on BSC Testnet (Chain ID 97)
        0x133b6765f8a3951f7a0ce32008d8f4f54fe7c598
```

### Key Terms (English · Lao)
- **Connect Wallet** — ເຊື່ອມຕໍ່ກະເປົາ (sharing your public address with a dApp — never your seed phrase)
- **Injected Connector** — ຕົວເຊື່ອມຕໍ່ກະເປົາໃນ Browser (detects browser extensions like MetaMask via `window.ethereum` / EIP-6963)
- **Chain ID** — ລະຫັດເຄືອຂ່າຍ (`97` for BSC Testnet, `56` for BSC Mainnet)
- **Free Read (`eth_call`)** — ການອ່ານຂໍ້ມູນແບບບໍ່ເສຍຄ່າ Gas

> **Wagmi v3 note (checked against wagmi.sh):** In `wagmi@3.x`, `useConnection()` replaces the older v2 `useAccount()`, and connectors come from `useConnectors()` alongside `useConnect()`. Also note `wagmi@3.7.x` requires `typescript >= 5.9.3`.

---

## 2. Exact Code for Today's Step

> **Stack & versions verified on 23 Dec 2026:** Vite `6.x`, React `19.x`, TypeScript `^5.9.3`, `wagmi@^3.7.0`, `viem@^2.58.0`, `@tanstack/react-query@^5.108.0`.  
> All files below are also saved in `/workspace/web3-learning/certificate-dapp/frontend/` and verified with `tsc -b && vite build`.

### 1) `package.json`
```json
{
  "name": "certificate-dapp-frontend",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "@tanstack/react-query": "^5.108.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "viem": "^2.58.0",
    "wagmi": "^3.7.0"
  },
  "devDependencies": {
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "@vitejs/plugin-react": "^4.3.4",
    "typescript": "^5.9.3",
    "vite": "^6.0.0"
  }
}
```

### 2) `src/wagmi.ts`
```ts
import { createConfig, http } from "wagmi";
import { bscTestnet } from "wagmi/chains";
import { injected } from "wagmi/connectors";

export const config = createConfig({
  chains: [bscTestnet],
  connectors: [injected()],
  transports: {
    // Official BSC Testnet RPC from docs.bnbchain.org
    [bscTestnet.id]: http("https://bsc-testnet-dataseed.bnbchain.org"),
  },
});

declare module "wagmi" {
  interface Register {
    config: typeof config;
  }
}
```

### 3) `src/contract.ts`
```ts
import type { Address } from "viem";

// Live CertificateRegistry deployed on BNB Smart Chain Testnet (Chain ID 97)
export const CONTRACT_ADDRESS: Address =
  "0x133b6765f8a3951f7a0ce32008d8f4f54fe7c598";

export const BSCSCAN_TESTNET_URL = "https://testnet.bscscan.com";
```

### 4) `src/components/WalletBar.tsx`
```tsx
import {
  useConnect,
  useConnection,
  useConnectors,
  useDisconnect,
  useSwitchChain,
} from "wagmi";
import { bscTestnet } from "wagmi/chains";

function shortAddress(address: string) {
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

export function WalletBar() {
  const { address, chainId, isConnected } = useConnection();
  const { connect, isPending, error } = useConnect();
  const connectors = useConnectors();
  const { disconnect } = useDisconnect();
  const { switchChain, isPending: isSwitching } = useSwitchChain();

  const wrongNetwork = isConnected && chainId !== bscTestnet.id;

  return (
    <header className="wallet-bar">
      <div>
        <strong>Sabaidee Crypto</strong> · Certificate Verifier
        <span className="badge">BSC Testnet (97)</span>
      </div>

      <div className="wallet-actions">
        {!isConnected ? (
          connectors.map((connector) => (
            <button
              key={connector.uid}
              onClick={() => connect({ connector })}
              disabled={isPending}
            >
              {isPending ? "Connecting…" : `Connect ${connector.name}`}
            </button>
          ))
        ) : (
          <>
            {wrongNetwork ? (
              <button
                className="btn-warn"
                onClick={() => switchChain({ chainId: bscTestnet.id })}
                disabled={isSwitching}
              >
                {isSwitching ? "Switching…" : "Switch to BSC Testnet"}
              </button>
            ) : (
              <span className="status-ok">
                Connected: {shortAddress(address!)}
              </span>
            )}
            <button className="btn-secondary" onClick={() => disconnect()}>
              Disconnect
            </button>
          </>
        )}
      </div>

      {error && <p className="error-text">{error.message}</p>}
    </header>
  );
}
```

### 5) `src/App.tsx`
```tsx
import { useConnection } from "wagmi";
import { bscTestnet } from "wagmi/chains";
import { WalletBar } from "./components/WalletBar";
import { BSCSCAN_TESTNET_URL, CONTRACT_ADDRESS } from "./contract";

export default function App() {
  const { address, chainId, isConnected } = useConnection();

  return (
    <div className="container">
      <WalletBar />

      <main className="card">
        <h1>Certificate Verification dApp</h1>
        <p>
          Connected contract:{" "}
          <a
            href={`${BSCSCAN_TESTNET_URL}/address/${CONTRACT_ADDRESS}`}
            target="_blank"
            rel="noreferrer"
          >
            <code>{CONTRACT_ADDRESS}</code>
          </a>
        </p>

        <div className="info-box">
          <p>
            <strong>Wallet status:</strong>{" "}
            {isConnected
              ? `Connected (${address})`
              : "Not connected (public verify still works!)"}
          </p>
          <p>
            <strong>Current chain ID:</strong>{" "}
            {isConnected ? chainId : `Defaulting to BSC Testnet (${bscTestnet.id})`}
          </p>
        </div>

        <p className="muted">
          Next step (Lesson 10): read <code>verifyById</code> and{" "}
          <code>verifyByHash</code> directly from this contract with zero gas.
        </p>
      </main>
    </div>
  );
}
```

### 6) `src/main.tsx`
```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { WagmiProvider } from "wagmi";
import { config } from "./wagmi";
import App from "./App";
import "./index.css";

const queryClient = new QueryClient();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </WagmiProvider>
  </StrictMode>
);
```

---

## 3. Try This (Hands-On · ~15 Minutes · Testnet Only)

1. In your `certificate-dapp` repo on your Mac, create a `frontend/` folder with the files above (plus `tsconfig.json`, `vite.config.ts`, `index.html`, and `src/index.css` — or copy `frontend/` straight from the workspace).
2. Run:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
3. Open the local Vite URL (usually `http://localhost:5173`) in the browser where MetaMask is installed.
4. Click **Connect MetaMask** (or **Connect Injected**) and approve the connection in MetaMask (this only shares your public address — no gas, no transaction).
5. **Test the network guard:** In MetaMask, switch to Ethereum Mainnet (or another network). Watch the header turn into a red **Switch to BSC Testnet** button, click it, and confirm MetaMask switches back to Chain ID `97`.
6. Click **Disconnect** and confirm the page falls back cleanly to `Not connected (public verify still works!)`.

### Done When
- `npm run dev` runs with zero TypeScript or console errors.
- Your wallet address (`0x3321…e38c`) and Chain ID `97` appear when connected.
- Switching to another network in MetaMask triggers the **Switch to BSC Testnet** button, and clicking it switches you back to `97`.

---

## 4. Quick Quiz (2 Questions)

1. When a user clicks **Connect Wallet** in your React app and approves in MetaMask, does your frontend receive their private key or seed phrase?
2. Why do we pass an `http("https://bsc-testnet-dataseed.bnbchain.org")` transport in `wagmi.ts` even though MetaMask is already installed in the browser?

*(Scroll down for answers)*

<details>
<summary>Quiz Answers</summary>

1. **No!** Connecting a wallet only exposes the user's **public address** and current **Chain ID** (plus lets the app *request* signatures via MetaMask). The private key and seed phrase never leave MetaMask.
2. Because **public visitors** who want to verify a certificate might not have MetaMask installed or connected at all! Giving `wagmi` an HTTP RPC transport lets the app read `verifyById` and `verifyByHash` directly from BSC Testnet for anyone, with no wallet required.

</details>

---

## 5. KOL Angle (@SabaideeCrypto)

> **"Connect Wallet ບໍ່ແມ່ນການມອບກະແຈ"** — A great 30-second Lao explainer for beginners: compare *Connect Wallet* (just showing your public address, like giving someone your bank account number so they can check it) vs *Sign Transaction / Approve* (actually signing a permission) vs *Seed Phrase* (never, ever type it on any website).
