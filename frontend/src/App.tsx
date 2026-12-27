import { useConnection } from "wagmi";
import { WalletBar } from "./components/WalletBar";
import { VerifyPanel } from "./components/VerifyPanel";
import { BSCSCAN_TESTNET_URL, CONTRACT_ADDRESS } from "./contract";

export default function App() {
  const { isConnected } = useConnection();

  return (
    <div className="container">
      <WalletBar />

      <main className="card">
        <h1>Certificate Verification dApp</h1>
        <p>
          Contract:{" "}
          <a
            href={`${BSCSCAN_TESTNET_URL}/address/${CONTRACT_ADDRESS}`}
            target="_blank"
            rel="noreferrer"
          >
            <code>{CONTRACT_ADDRESS}</code>
          </a>
        </p>

        <VerifyPanel />

        <p className="muted">
          {isConnected ? "Wallet connected. " : "No wallet connected. "}
          Verifying is public and free either way. Next step (Lesson 11): issue a
          certificate from the owner wallet.
        </p>
      </main>
    </div>
  );
}