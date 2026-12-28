import { useEffect, useState, type FormEvent } from "react";
import {
    useConnection,
    useReadContract,
    useWaitForTransactionReceipt,
    useWriteContract,
} from "wagmi";
import { bscTestnet } from "wagmi/chains";
import { useQueryClient } from "@tanstack/react-query";
import {
    BaseError,
    ContractFunctionRevertedError,
    UserRejectedRequestError,
} from "viem";
import {
    BSCSCAN_TESTNET_URL,
    CONTRACT_ADDRESS,
    certificateRegistryAbi,
} from "../contract";

function friendlyError(error: Error | null) {
    if (!error) return null;
    if (error instanceof BaseError) {
        const rejected = error.walk((e) => e instanceof UserRejectedRequestError);
        if (rejected) return "You rejected the transaction in MetaMask. Nothing was revoked.";
        const reverted = error.walk((e) => e instanceof ContractFunctionRevertedError);
        if (reverted instanceof ContractFunctionRevertedError) {
            return reverted.reason ?? reverted.shortMessage;
        }
        return error.shortMessage;
    }
    return error.message;
}

export function RevokePanel() {
    const { address, chainId, isConnected } = useConnection();
    const queryClient = useQueryClient();

    const [idInput, setIdInput] = useState("");
    const [reason, setReason] = useState("");
    const [formError, setFormError] = useState<string | null>(null);

    const owner = useReadContract({
        address: CONTRACT_ADDRESS,
        abi: certificateRegistryAbi,
        functionName: "owner",
        chainId: bscTestnet.id,
    });

    const {
        writeContract,
        data: hash,
        isPending,
        error: writeError,
        reset,
    } = useWriteContract();

    const receipt = useWaitForTransactionReceipt({
        hash,
        chainId: bscTestnet.id,
    });

    const isOwner =
        !!address &&
        !!owner.data &&
        address.toLowerCase() === owner.data.toLowerCase();
    const wrongNetwork = isConnected && chainId !== bscTestnet.id;

    useEffect(() => {
        if (receipt.isSuccess) {
            void queryClient.invalidateQueries();
        }
    }, [receipt.isSuccess, queryClient]);

    function handleSubmit(event: FormEvent) {
        event.preventDefault();
        setFormError(null);

        if (!isConnected) {
            setFormError("Connect the owner wallet first.");
            return;
        }
        if (wrongNetwork) {
            setFormError("Switch MetaMask to BSC Testnet first.");
            return;
        }
        if (!isOwner) {
            setFormError("Only the owner wallet can revoke a certificate.");
            return;
        }
        if (!/^\d+$/.test(idInput.trim()) || BigInt(idInput.trim()) === 0n) {
            setFormError("Enter a certificate ID: a whole number starting from 1.");
            return;
        }
        if (!reason.trim()) {
            setFormError("Enter a short reason. The contract stores it, and Verify shows it.");
            return;
        }

        reset();
        writeContract({
            address: CONTRACT_ADDRESS,
            abi: certificateRegistryAbi,
            functionName: "revoke",
            args: [BigInt(idInput.trim()), reason.trim()],
            chainId: bscTestnet.id,
        });
    }

    const busy = isPending || receipt.isLoading;
    const writeMessage = friendlyError(writeError);
    const receiptFailed = receipt.data?.status === "reverted";

    return (
        <section className="revoke">
            <h2>Revoke a Certificate</h2>
            <p className="muted">
                Owner only. Revoking does not delete the certificate. It marks it revoked,
                keeps the history, and costs a little test BNB. Use a practice certificate,
                not #1 or #2.
            </p>

            {!isConnected && (
                <p className="muted">Connect the owner wallet in the bar above to revoke.</p>
            )}
            {isConnected && wrongNetwork && (
                <p className="error-text">Your wallet is not on BSC Testnet. Switch network first.</p>
            )}
            {isConnected && !wrongNetwork && owner.data && !isOwner && (
                <p className="error-text">
                    Connected wallet is not the issuer. Only {owner.data.slice(0, 6)}…
                    {owner.data.slice(-4)} can revoke.
                </p>
            )}
            {isConnected && !wrongNetwork && isOwner && (
                <p className="status-ok">Owner wallet connected. You can revoke.</p>
            )}

            <form className="issue-form" onSubmit={handleSubmit}>
                <label>
                    Certificate ID
                    <input
                        value={idInput}
                        onChange={(e) => setIdInput(e.target.value)}
                        placeholder="e.g. 3"
                        inputMode="numeric"
                    />
                </label>
                <label>
                    Reason
                    <input
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        placeholder="e.g. Issued by mistake"
                    />
                </label>
                <button
                    type="submit"
                    className="btn-warn"
                    disabled={busy || !isOwner || wrongNetwork}
                >
                    {isPending
                        ? "Confirm in MetaMask…"
                        : receipt.isLoading
                            ? "Waiting for confirmation…"
                            : "Revoke certificate"}
                </button>
            </form>

            {formError && <p className="error-text">{formError}</p>}
            {writeMessage && <p className="error-text">{writeMessage}</p>}
            {receipt.isError && (
                <p className="error-text">{friendlyError(receipt.error)}</p>
            )}
            {receiptFailed && (
                <p className="error-text">The transaction was mined but reverted. Nothing was revoked.</p>
            )}

            {hash && (
                <p className="muted">
                    Transaction:{" "}
                    <a
                        href={`${BSCSCAN_TESTNET_URL}/tx/${hash}`}
                        target="_blank"
                        rel="noreferrer"
                    >
                        <code>{hash}</code>
                    </a>
                </p>
            )}

            {receipt.isSuccess && !receiptFailed && (
                <div className="result result-revoked">
                    <h3>⚠️ Revoked on BSC Testnet</h3>
                    <p>
                        Look up certificate #{idInput.trim() || "…"} in the Verify panel.
                        It should now show REVOKED, with the reason you entered.
                    </p>
                </div>
            )}
        </section>
    );
}