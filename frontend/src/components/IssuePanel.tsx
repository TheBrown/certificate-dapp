import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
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
    keccak256,
    parseEventLogs,
    stringToHex,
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
        if (rejected) return "You rejected the transaction in MetaMask. Nothing was issued.";
        const reverted = error.walk((e) => e instanceof ContractFunctionRevertedError);
        if (reverted instanceof ContractFunctionRevertedError) {
            return reverted.reason ?? reverted.shortMessage;
        }
        return error.shortMessage;
    }
    return error.message;
}

export function IssuePanel() {
    const { address, chainId, isConnected } = useConnection();
    const queryClient = useQueryClient();

    const [recipientName, setRecipientName] = useState("");
    const [course, setCourse] = useState("");
    const [certificateText, setCertificateText] = useState("");
    const [file, setFile] = useState<File | null>(null);
    const [fileHash, setFileHash] = useState<`0x${string}` | null>(null);
    const [fileError, setFileError] = useState<string | null>(null);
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

    // Hash the raw bytes of the chosen file. The file never leaves the browser.
    useEffect(() => {
        let cancelled = false;
        if (!file) {
            setFileHash(null);
            setFileError(null);
            return;
        }
        setFileHash(null);
        setFileError(null);
        void file
            .arrayBuffer()
            .then((buffer) => {
                if (cancelled) return;
                // keccak256 accepts a Uint8Array of the file bytes (viem docs).
                setFileHash(keccak256(new Uint8Array(buffer)));
            })
            .catch(() => {
                if (!cancelled) setFileError("Could not read that file. Try choosing it again.");
            });
        return () => {
            cancelled = true;
        };
    }, [file]);

    // If a file is chosen, its byte hash is the certificate hash.
    // Otherwise keep Lesson 11: keccak256 of the certificate text.
    const textHash = useMemo(() => {
        const text = certificateText.trim();
        if (!text) return null;
        return keccak256(stringToHex(text));
    }, [certificateText]);

    const certHash = file ? fileHash : textHash;

    const isOwner =
        !!address &&
        !!owner.data &&
        address.toLowerCase() === owner.data.toLowerCase();
    const wrongNetwork = isConnected && chainId !== bscTestnet.id;

    // After the transaction is mined, refresh the public reads (count, verify results)
    useEffect(() => {
        if (receipt.isSuccess) {
            void queryClient.invalidateQueries();
        }
    }, [receipt.isSuccess, queryClient]);

    const issuedId = useMemo(() => {
        if (!receipt.data) return null;
        const issued = parseEventLogs({
            abi: certificateRegistryAbi,
            eventName: "CertificateIssued",
            logs: receipt.data.logs,
        });
        const id = issued[0]?.args.id;
        return id !== undefined ? id.toString() : null;
    }, [receipt.data]);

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
            setFormError("Only the owner wallet can issue a certificate.");
            return;
        }
        if (!recipientName.trim() || !course.trim()) {
            setFormError("Fill in the recipient name and the course.");
            return;
        }
        if (file && !fileHash) {
            setFormError(fileError ?? "Still hashing the file. Wait a moment and try again.");
            return;
        }
        if (!certHash) {
            setFormError("Choose a certificate file, or paste the certificate text.");
            return;
        }

        reset();
        writeContract({
            address: CONTRACT_ADDRESS,
            abi: certificateRegistryAbi,
            functionName: "issue",
            args: [certHash, recipientName.trim(), course.trim()],
            chainId: bscTestnet.id,
        });
    }

    const busy = isPending || receipt.isLoading;
    const writeMessage = friendlyError(writeError);
    const receiptFailed = receipt.data?.status === "reverted";

    return (
        <section className="issue">
            <h2>Issue a Certificate</h2>
            <p className="muted">
                Owner only. This sends a transaction and costs a little test BNB (tBNB).
                Verifying stays free for everyone.
            </p>

            {!isConnected && (
                <p className="muted">Connect the owner wallet in the bar above to issue.</p>
            )}
            {isConnected && wrongNetwork && (
                <p className="error-text">Your wallet is not on BSC Testnet. Switch network first.</p>
            )}
            {isConnected && !wrongNetwork && owner.data && !isOwner && (
                <p className="error-text">
                    Connected wallet is not the issuer. Only {owner.data.slice(0, 6)}…
                    {owner.data.slice(-4)} can issue.
                </p>
            )}
            {isConnected && !wrongNetwork && isOwner && (
                <p className="status-ok">Owner wallet connected. You can issue.</p>
            )}

            <form className="issue-form" onSubmit={handleSubmit}>
                <label>
                    Recipient name
                    <input
                        value={recipientName}
                        onChange={(e) => setRecipientName(e.target.value)}
                        placeholder="e.g. Somsack Phommachanh"
                    />
                </label>
                <label>
                    Course
                    <input
                        value={course}
                        onChange={(e) => setCourse(e.target.value)}
                        placeholder="e.g. Web3 Basics"
                    />
                </label>
                <label>
                    Certificate file (PDF or any file)
                    <input
                        type="file"
                        accept=".pdf,application/pdf,.txt,text/plain,image/*"
                        onChange={(e: ChangeEvent<HTMLInputElement>) => {
                            setFile(e.target.files?.[0] ?? null);
                        }}
                    />
                </label>
                {file && (
                    <p className="hash-preview">
                        File: <strong>{file.name}</strong> · {file.size.toLocaleString()} bytes
                        {fileHash ? "" : " · hashing…"}
                        {" "}
                        <button
                            type="button"
                            className="btn-secondary"
                            onClick={() => setFile(null)}
                        >
                            Clear file
                        </button>
                    </p>
                )}
                {fileError && <p className="error-text">{fileError}</p>}

                <label>
                    Certificate text {file ? "(ignored while a file is selected)" : "(used only if no file is selected)"}
                    <textarea
                        value={certificateText}
                        onChange={(e) => setCertificateText(e.target.value)}
                        placeholder="Paste the certificate details. The app hashes this text."
                        rows={3}
                        disabled={!!file}
                    />
                </label>

                <p className="hash-preview">
                    keccak256 {file ? "of the file bytes" : "of the text"}:{" "}
                    <code>{certHash ?? "—"}</code>
                </p>

                <button type="submit" disabled={busy || !isOwner || wrongNetwork}>
                    {isPending
                        ? "Confirm in MetaMask…"
                        : receipt.isLoading
                            ? "Waiting for confirmation…"
                            : "Issue certificate"}
                </button>
            </form>

            {formError && <p className="error-text">{formError}</p>}
            {writeMessage && <p className="error-text">{writeMessage}</p>}
            {receipt.isError && (
                <p className="error-text">{friendlyError(receipt.error)}</p>
            )}
            {receiptFailed && (
                <p className="error-text">The transaction was mined but reverted. Nothing was issued.</p>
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
                <div className="result result-valid">
                    <h3>✅ Issued on BSC Testnet</h3>
                    <p>
                        {issuedId ? (
                            <>
                                New certificate ID: <strong>#{issuedId}</strong>.{" "}
                            </>
                        ) : null}
                        Check it in the Verify panel above, by ID or by the hash shown in the form.
                    </p>
                </div>
            )}
        </section>
    );
}