
import { useState } from "react";
import "./App.css";

const USER_API = "";
const URL_API = "";

function App() {

    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [token, setToken] = useState("");
    const [isRegister, setIsRegister] = useState(false);

    const [longUrl, setLongUrl] = useState("");
    const [shortUrl, setShortUrl] = useState("");
    const [message, setMessage] = useState("");

    // Register or login
    const handleAuth = async (e) => {

        e.preventDefault();
        setMessage("");

        const endpoint = isRegister
            ? "/api/register"
            : "/api/login";

        const body = isRegister
            ? { username, email, password }
            : { email, password };

        try {

            const response = await fetch(
                `${USER_API}${endpoint}`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(body)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setMessage(data.error || "Request failed");
                return;
            }

            if (isRegister) {

                setMessage("Registration successful. Please login.");
                setIsRegister(false);
                setPassword("");

            } else {

                setToken(data.token);
                setPassword("");
                setMessage("Login successful!");

            }

        } catch {

            setMessage("Unable to connect to User Service");

        }
    };

    // Shorten URL
    const handleShorten = async (e) => {

        e.preventDefault();
        setMessage("");
        setShortUrl("");

        try {

            const response = await fetch(
                `${URL_API}/api/shorten`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify({ longUrl })
                }
            );

            const data = await response.json();

            if (response.status === 401) {
                setToken("");
                setMessage("Session expired. Please login again.");
                return;
            }

            if (!response.ok) {
                setMessage(data.error || "URL shortening failed");
                return;
            }

            setShortUrl(data.shortUrl);
            setMessage("URL shortened successfully!");

        } catch {

            setMessage("Unable to connect to URL Service");

        }
    };

    // Logout
    const handleLogout = () => {

        setToken("");
        setPassword("");
        setShortUrl("");
        setLongUrl("");
        setMessage("Logged out successfully");

    };

    // Copy short URL
    const handleCopy = async () => {

        try {
            await navigator.clipboard.writeText(shortUrl);
            setMessage("Copied to clipboard!");
        } catch {
            setMessage("Unable to copy URL");
        }
    };

    return (
        <div className="container">
            <main className="card">
                <h1>URL Shortener</h1>

                {!token ? (
                    <form className="auth-form" onSubmit={handleAuth}>
                        <h2>{isRegister ? "Register" : "Login"}</h2>

                        {isRegister && (
                            <input
                                type="text"
                                placeholder="Username"
                                value={username}
                                onChange={(e) =>
                                    setUsername(e.target.value)
                                }
                                required
                            />
                        )}

                        <input
                            type="email"
                            placeholder="Email"
                            value={email}
                            onChange={(e) =>
                                setEmail(e.target.value)
                            }
                            required
                        />

                        <input
                            type="password"
                            placeholder="Password"
                            value={password}
                            onChange={(e) =>
                                setPassword(e.target.value)
                            }
                            required
                        />

                        <div className="button-row">
                            <button type="submit">
                                {isRegister ? "Register" : "Login"}
                            </button>

                            <button
                                type="button"
                                className="secondary-button"
                                onClick={() => {
                                    setIsRegister(!isRegister);
                                    setMessage("");
                                }}
                            >
                                {isRegister
                                    ? "Already have an account?"
                                    : "Create an account"}
                            </button>
                        </div>
                    </form>
                ) : (
                    <div className="shortener">
                        <button
                            type="button"
                            className="logout-button"
                            onClick={handleLogout}
                        >
                            Logout
                        </button>

                        <form className="shorten-form" onSubmit={handleShorten}>
                            <input
                                type="url"
                                placeholder="Enter your long URL"
                                value={longUrl}
                                onChange={(e) =>
                                    setLongUrl(e.target.value)
                                }
                                required
                            />

                            <button type="submit">Shorten URL</button>
                        </form>

                        {shortUrl && (
                            <div className="result">
                                <p>Short URL</p>
                                <div className="short-link">
                                    <a
                                        href={shortUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        {shortUrl}
                                    </a>
                                    <button type="button" onClick={handleCopy}>
                                        Copy
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {message && <p className="message" role="status">{message}</p>}
            </main>
        </div>
    );
}

export default App;
