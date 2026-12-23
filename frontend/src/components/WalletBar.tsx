import { useConnect, useConnection, useConnectors, useDisconnect, useSwitchChain } from "wagmi";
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
              <span className="status-ok">Connected: {shortAddress(address!)}</span>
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
