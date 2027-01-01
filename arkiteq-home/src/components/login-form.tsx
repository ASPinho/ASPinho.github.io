import React, {useState} from "react";

export type LoginMode = "sign-in" | "reset";

export interface LoginMessage {
    kind: "error" | "info";
    text: string;
}

interface LoginFormProps {
    mode: LoginMode;
    onModeChange: (mode: LoginMode) => void;
    onSubmit: (email: string, password: string) => void;
    busy?: boolean;
    message?: LoginMessage;
}

const COPY: Record<LoginMode, {title: string, action: string}> = {
    "sign-in": {title: "Sign in", action: "Sign in"},
    "reset": {title: "Reset password", action: "Send email"},
};

/* Email and password form. There is no "create account": André adds accounts in the Firebase console.
   Knows nothing about Firebase: the page passes in what happens on submit. */
function LoginForm({mode, onModeChange, onSubmit, busy = false, message}: LoginFormProps) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    return (
        <form
            className="login-form retro-console"
            aria-labelledby="login-title"
            onSubmit={(event) => {
                event.preventDefault();
                onSubmit(email.trim(), password);
            }}
        >
            <h2 id="login-title">{COPY[mode].title}</h2>

            <label className="login-form__field">
                <span>Email</span>
                <input type="email" name="email" autoComplete="username" required
                       value={email} onChange={(e) => setEmail(e.target.value)}/>
            </label>

            {mode !== "reset" && (
                <label className="login-form__field">
                    <span>Password</span>
                    <input type="password" name="password" required
                           autoComplete="current-password"
                           value={password} onChange={(e) => setPassword(e.target.value)}/>
                </label>
            )}

            {message && (
                <p className={`login-form__message login-form__message--${message.kind}`}
                   role={message.kind === "error" ? "alert" : "status"}>
                    {message.text}
                </p>
            )}

            <button type="submit" className="app-button" disabled={busy}>{COPY[mode].action}</button>

            <div className="login-form__links">
                {mode === "sign-in" ? (
                    <button type="button" className="link-button" onClick={() => onModeChange("reset")}>
                        Forgot password?
                    </button>
                ) : (
                    <button type="button" className="link-button" onClick={() => onModeChange("sign-in")}>
                        Back to sign in
                    </button>
                )}
            </div>
        </form>
    );
}

export default LoginForm;
