"use client";

import { useEffect, useState } from "react";

const CODE_PATTERN = /^[A-Za-z0-9_-]{1,40}$/;
const CODE_CHARS = "abcdefghjkmnpqrstuvwxyz23456789";

function randomCode() {
    const bytes = crypto.getRandomValues(new Uint8Array(6));
    return Array.from(bytes, (b) => CODE_CHARS[b % CODE_CHARS.length]).join("");
}

export default function Page() {
    const [host, setHost] = useState("");
    const [long, setLong] = useState("");
    const [code, setCode] = useState("");
    const [status, setStatus] = useState({ kind: "idle", text: "" });
    const [shortUrl, setShortUrl] = useState("");
    const [copied, setCopied] = useState(false);

    // window is only available after hydration, so the host is filled in here
    useEffect(() => setHost(window.location.host), []);

    function reset() {
        if (status.kind !== "busy") setStatus({ kind: "idle", text: "" });
        setShortUrl("");
        setCopied(false);
    }

    function edit(setter) {
        return (e) => {
            setter(e.target.value);
            reset();
        };
    }

    function pickRandom() {
        setCode(randomCode());
        reset();
    }

    async function create(e) {
        e.preventDefault();
        if (!long.trim().includes(".")) {
            setStatus({ kind: "invalid", text: "Enter a full link, like example.com/page." });
            return;
        }
        if (!CODE_PATTERN.test(code)) {
            setStatus({ kind: "invalid", text: "Short codes can use letters, numbers, - and _ (up to 40)." });
            return;
        }

        setStatus({ kind: "busy", text: "Creating your link…" });
        try {
            const response = await fetch("/api/create", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ long: long.trim(), code }),
            });
            if (response.ok) {
                setShortUrl(`${window.location.origin}/${code}`);
                setStatus({ kind: "created", text: "Short link created." });
            } else if (response.status === 409) {
                setStatus({ kind: "taken", text: `/${code} is already taken. Try another code.` });
            } else if (response.status === 400) {
                setStatus({ kind: "invalid", text: "Enter a full link, like example.com/page, and a short code." });
            } else {
                setStatus({ kind: "error", text: "The link couldn't be created. Try again in a moment." });
            }
        } catch {
            setStatus({ kind: "error", text: "Couldn't reach the server. Check your connection and try again." });
        }
    }

    async function copy() {
        try {
            await navigator.clipboard.writeText(shortUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            setStatus({ kind: "created", text: "Copying isn't allowed here. Select the link and copy it." });
        }
    }

    const shortLength = host.length + 1 + code.length;
    const showSaving = long.trim() && code && host && long.trim().length > shortLength;
    const busy = status.kind === "busy";

    return (
        <div className="wrap">
            <header className="top">
                <a className="wordmark" href="/">Vibnex</a>
                <a href="https://github.com/vibhuthespeedst/Vibnex">Source on GitHub</a>
            </header>

            <main>
                <h1 className="preview" data-state={status.kind} aria-label="Your short link">
                    <span className="host">{host ? `${host}/` : " "}</span>
                    <span className={code ? "code" : "code placeholder"}>{code || "your-code"}</span>
                </h1>
                <p className="saving" aria-live="polite">
                    {showSaving ? (
                        <>From <b>{long.trim().length}</b> characters to <b>{shortLength}</b>.</>
                    ) : (
                        "Paste a long link and choose the code people will see."
                    )}
                </p>

                <form className="form" onSubmit={create} noValidate>
                    <div className="field">
                        <label htmlFor="long">Long link</label>
                        <input
                            id="long"
                            className="input"
                            type="text"
                            inputMode="url"
                            autoComplete="url"
                            spellCheck="false"
                            placeholder="https://example.com/a/very/long/page"
                            value={long}
                            onChange={edit(setLong)}
                        />
                    </div>

                    <div className="field">
                        <label htmlFor="code">Short code</label>
                        <div className="code-row">
                            <input
                                id="code"
                                className="input"
                                type="text"
                                autoComplete="off"
                                spellCheck="false"
                                maxLength={40}
                                placeholder="team-offsite"
                                aria-describedby="code-hint"
                                value={code}
                                onChange={edit(setCode)}
                            />
                            <button type="button" className="btn" onClick={pickRandom}>
                                Random code
                            </button>
                        </div>
                        <p className="hint" id="code-hint">Letters, numbers, - and _</p>
                    </div>

                    <button type="submit" className="btn primary" disabled={busy}>
                        {busy ? "Creating…" : "Create short link"}
                    </button>

                    <div aria-live="polite">
                        {shortUrl ? (
                            <div className="result">
                                <a href={shortUrl} target="_blank" rel="noopener noreferrer">{shortUrl}</a>
                                <button type="button" className="btn" onClick={copy}>{copied ? "Copied" : "Copy link"}</button>
                                <a className="btn" href={shortUrl} target="_blank" rel="noopener noreferrer">Open link</a>
                            </div>
                        ) : (
                            <p className="status" data-kind={status.kind}>{status.text}</p>
                        )}
                    </div>
                </form>
            </main>
        </div>
    );
}
