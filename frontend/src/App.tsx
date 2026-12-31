import { useConnection } from "wagmi";
import { WalletBar } from "./components/WalletBar";
import { VerifyPanel } from "./components/VerifyPanel";
import { IssuePanel } from "./components/IssuePanel";
import { RevokePanel } from "./components/RevokePanel";
import { BSCSCAN_TESTNET_URL, CONTRACT_ADDRESS } from "./contract";

const polishCss = [
  ".container code { overflow-wrap: anywhere; }",
  ".contract-links { display: flex; flex-wrap: wrap; gap: 8px 20px; }",
  ".issuer-tools { margin-top: 28px; border-top: 1px solid #2b3139; padding-top: 16px; }",
  ".issuer-tools > summary { cursor: pointer; color: #f0b90b; font-weight: 600; }",
  ":is(button, a, input, textarea, summary):focus-visible { outline: 2px solid #f0b90b; outline-offset: 3px; }",
  "@media (max-width: 480px) { body { padding: 12px; } .card { padding: 16px; } .result dl { grid-template-columns: 1fr; gap: 2px; } .result dd { margin-bottom: 8px; } }",
].join("\n");

export default function App() {
  const { isConnected } = useConnection();
  const explorer = BSCSCAN_TESTNET_URL + "/address/" + CONTRACT_ADDRESS;

  return (
    <div className="container">
      <style>{polishCss}</style>
      <WalletBar />

      <main className="card">
        <h1>Certificate Verification dApp</h1>
        <p lang="lo">ກວດໃບປະກາດໄດ້ເລີຍ ບໍ່ຕ້ອງເຊື່ອມຕໍ່ Wallet ແລະ ບໍ່ເສຍຄ່າ Gas.</p>
        <p>
          Check a certificate by its ID or hash. This is an educational project on
          BNB Smart Chain Testnet. Use test BNB only.
        </p>

        <p>
          Contract: <code>{CONTRACT_ADDRESS}</code>
        </p>
        <p className="contract-links">
          <a href={explorer + "#code"} target="_blank" rel="noreferrer">
            Contract code on testnet BscScan →
          </a>
          <a
            href={"https://repo.sourcify.dev/97/" + CONTRACT_ADDRESS}
            target="_blank"
            rel="noreferrer"
          >
            Source on Sourcify →
          </a>
        </p>

        <VerifyPanel />

        <details className="issuer-tools">
          <summary>Issuer tools: issue or revoke a certificate</summary>
          <p className="muted">
            Names, courses, and revocation reasons are public and permanent on the
            blockchain. Use sample data only.
          </p>
          <IssuePanel />
          <RevokePanel />
        </details>

        <footer className="muted">
          <p>
            {isConnected ? "Wallet connected. " : "No wallet connected. "}
            Verifying is public and free. Issuing and revoking need the owner wallet
            and a little test BNB.
          </p>
          <p>
            A valid result means this contract issued the certificate and it has not
            been revoked. It is not an official accredited certificate.
          </p>
        </footer>
      </main>
    </div>
  );
}