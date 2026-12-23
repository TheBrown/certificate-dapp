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
            {isConnected ? `Connected (${address})` : "Not connected (public verify still works!)"}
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
