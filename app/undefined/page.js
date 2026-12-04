export default function NotFound() {
    return (
        <div className="wrap">
            <header className="top">
                <a className="wordmark" href="/">Vibnex</a>
            </header>
            <main className="missing">
                <h1>This short link doesn't exist.</h1>
                <p>Check the code for typos, or create a new short link.</p>
                <a className="btn primary" href="/">Create a short link</a>
            </main>
        </div>
    );
}
