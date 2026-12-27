import { useState, type FormEvent } from "react";
import { useReadContract } from "wagmi";
import { bscTestnet } from "wagmi/chains";
import { isHash, type Hex } from "viem";
import {
    BSCSCAN_TESTNET_URL,
    CONTRACT_ADDRESS,
    certificateRegistryAbi,
} from "../contract";

type Mode = "id" | "hash";

// What the user asked us to look up (only set after they click Verify)
type Query =
    | { mode: "id"; id: bigint }
    | { mode: "hash"; hash: Hex }
    | null;

// Same shape as the Solidity Certificate struct
type Certificate = {
    certHash: Hex;
    recipientName: string;
    course: string;
    issuedAt: bigint;
    revoked: boolean;
    revokedAt: bigint;
    revokeReason: string;
    exists: boolean;
};

function formatTime(seconds: bigint) {
    if (seconds === 0n) return "—";
    return (
        new Date(Number(seconds) * 1000).toLocaleString("en-GB", {
            timeZone: "Asia/Vientiane",
            dateStyle: "medium",
            timeStyle: "short",
        }) + " (ICT)"
    );
}

export function VerifyPanel() {
    const [mode, setMode] = useState<Mode>("id");
    const [input, setInput] = useState("");
    const [inputError, setInputError] = useState<string | null>(null);
    const [query, setQuery] = useState<Query>(null);

    // Small public reads for the header line
    const issuer = useReadContract({
        address: CONTRACT_ADDRESS,
        abi: certificateRegistryAbi,
        functionName: "issuerName",
        chainId: bscTestnet.id,
    });
    const count = useReadContract({
        address: CONTRACT_ADDRESS,
        abi: certificateRegistryAbi,
        functionName: "certificateCount",
        chainId: bscTestnet.id,
    });

    // verifyById(id) — only runs after the user submits an ID
    const byId = useReadContract({
        address: CONTRACT_ADDRESS,
        abi: certificateRegistryAbi,
        functionName: "verifyById",
        args: query?.mode === "id" ? [query.id] : undefined,
        chainId: bscTestnet.id,
        query: { enabled: query?.mode === "id" },
    });

    // verifyByHash(hash) — only runs after the user submits a hash
    const byHash = useReadContract({
        address: CONTRACT_ADDRESS,
        abi: certificateRegistryAbi,
        functionName: "verifyByHash",
        args: query?.mode === "hash" ? [query.hash] : undefined,
        chainId: bscTestnet.id,
        query: { enabled: query?.mode === "hash" },
    });

    function switchMode(next: Mode) {
        setMode(next);
        setInput("");
        setInputError(null);
        setQuery(null);
    }

    function handleSubmit(event: FormEvent) {
        event.preventDefault();
        const value = input.trim();

        if (mode === "id") {
            if (!/^\d+$/.test(value) || BigInt(value) === 0n) {
                setInputError("Enter a certificate ID: a whole number starting from 1.");
                setQuery(null);
                return;
            }
            setInputError(null);
            setQuery({ mode: "id", id: BigInt(value) });
            return;
        }

        // A bytes32 hash is 0x + 64 hex characters
        if (!isHash(value)) {
            setInputError("Enter a hash: 0x followed by 64 hex characters.");
            setQuery(null);
            return;
        }
        setInputError(null);
        setQuery({ mode: "hash", hash: value });
    }

    // Pick the result of whichever lookup is active
    const active = query?.mode === "hash" ? byHash : byId;
    let result:
        | { valid: boolean; exists: boolean; revoked: boolean; id: bigint; cert: Certificate }
        | null = null;

    if (query?.mode === "id" && byId.data) {
        const [valid, exists, revoked, cert] = byId.data;
        result = { valid, exists, revoked, id: query.id, cert };
    } else if (query?.mode === "hash" && byHash.data) {
        const [valid, exists, revoked, id, cert] = byHash.data;
        result = { valid, exists, revoked, id, cert };
    }

    return (
        <section className="verify">
            <h2>Verify a Certificate</h2>
            <p className="muted">
                Issuer: <strong>{issuer.data ?? "…"}</strong> · Certificates issued:{" "}
                <strong>{count.data !== undefined ? count.data.toString() : "…"}</strong> · No
                wallet needed, no gas.
            </p>

            <div className="tabs">
                <button
                    type="button"
                    className={mode === "id" ? "" : "btn-secondary"}
                    onClick={() => switchMode("id")}
                >
                    By ID
                </button>
                <button
                    type="button"
                    className={mode === "hash" ? "" : "btn-secondary"}
                    onClick={() => switchMode("hash")}
                >
                    By Hash
                </button>
            </div>

            <form className="verify-form" onSubmit={handleSubmit}>
                <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={mode === "id" ? "Certificate ID, e.g. 1" : "0x… (64 hex characters)"}
                    inputMode={mode === "id" ? "numeric" : "text"}
                    spellCheck={false}
                />
                <button type="submit">Verify</button>
            </form>

            {inputError && <p className="error-text">{inputError}</p>}

            {query && active.isLoading && <p className="muted">Checking on BSC Testnet…</p>}

            {query && active.isError && (
                <div className="result result-error">
                    <p>Could not read the contract: {active.error?.message}</p>
                    <button type="button" onClick={() => active.refetch()}>
                        Try again
                    </button>
                </div>
            )}

            {result && <ResultCard result={result} />}
        </section>
    );
}

function ResultCard({
    result,
}: {
    result: {
        valid: boolean;
        exists: boolean;
        revoked: boolean;
        id: bigint;
        cert: Certificate;
    };
}) {
    const { valid, exists, revoked, id, cert } = result;

    if (!exists) {
        return (
            <div className="result result-missing">
                <h3>❌ NOT FOUND</h3>
                <p>No certificate on this registry matches that ID or hash.</p>
            </div>
        );
    }

    return (
        <div className={`result ${valid ? "result-valid" : "result-revoked"}`}>
            <h3>{valid ? "✅ VALID" : "⚠️ REVOKED"}</h3>
            <dl>
                <dt>Certificate ID</dt>
                <dd>#{id.toString()}</dd>

                <dt>Recipient</dt>
                <dd>{cert.recipientName}</dd>

                <dt>Course</dt>
                <dd>{cert.course}</dd>

                <dt>Issued at</dt>
                <dd>{formatTime(cert.issuedAt)}</dd>

                <dt>Hash</dt>
                <dd>
                    <code>{cert.certHash}</code>
                </dd>

                {revoked && (
                    <>
                        <dt>Revoked at</dt>
                        <dd>{formatTime(cert.revokedAt)}</dd>
                        <dt>Reason</dt>
                        <dd>{cert.revokeReason || "—"}</dd>
                    </>
                )}
            </dl>
            <a
                href={`${BSCSCAN_TESTNET_URL}/address/${CONTRACT_ADDRESS}#readContract`}
                target="_blank"
                rel="noreferrer"
            >
                Check it yourself on testnet BscScan →
            </a>
        </div>
    );
}