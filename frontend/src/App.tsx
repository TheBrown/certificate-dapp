import { useConnection } from "wagmi";
import { WalletBar } from "./components/WalletBar";
import { VerifyPanel } from "./components/VerifyPanel";
import { IssuePanel } from "./components/IssuePanel";
import { RevokePanel } from "./components/RevokePanel";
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

        <IssuePanel />

        <RevokePanel />

        <p className="muted">
          {isConnected ? "Wallet connected. " : "No wallet connected. "}
          Verifying is public and free. Issuing and revoking need the owner wallet and a little
          test BNB.
        </p>
      </main>
    </div>
  );
}