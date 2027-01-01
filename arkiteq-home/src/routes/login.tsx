import React, {useState} from "react";
import DefaultLayout from "../components/layouts/default-layout";
import LoginForm, {LoginMessage, LoginMode} from "../components/login-form";
import {authErrorMessage, isLoginAvailable, sendPasswordReset, signIn, signOutUser} from "../scripts/auth";
import {useUser} from "../scripts/use-user";
import "../styles/login.css";

function Login() {
    const user = useUser();
    const [mode, setMode] = useState<LoginMode>("sign-in");
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState<LoginMessage>();

    const run = async (action: () => Promise<void>, done?: string) => {
        setBusy(true);
        setMessage(undefined);
        try {
            await action();
            if (done) setMessage({kind: "info", text: done});
        } catch (error) {
            setMessage({kind: "error", text: authErrorMessage(error)});
        } finally {
            setBusy(false);
        }
    };

    const submit = (email: string, password: string) => mode === "reset"
        ? run(() => sendPasswordReset(email), "If that account exists, an email is on its way.")
        : run(() => signIn(email, password));

    const content = () => {
        if (!isLoginAvailable()) {
            return <p className="login-form retro-console">Sign in is not available yet.</p>;
        }
        if (user === undefined) return <p className="login-page__loading" role="status">Loading...</p>;
        if (user) {
            return (
                <section className="login-form login-form--account retro-console" aria-labelledby="account-title">
                    <h2 id="account-title">Your account</h2>
                    <p className="login-form__email">{user.email}</p>
                    {message && <p className="login-form__message login-form__message--error" role="alert">{message.text}</p>}
                    <button type="button" className="app-button app-button--secondary" disabled={busy}
                            onClick={() => run(signOutUser)}>
                        Sign out
                    </button>
                </section>
            );
        }
        return (
            <LoginForm
                mode={mode}
                onModeChange={(next) => {
                    setMode(next);
                    setMessage(undefined);
                }}
                onSubmit={submit}
                busy={busy}
                message={message}
            />
        );
    };

    return (
        <DefaultLayout pageTitle={user ? "Account" : "Sign in"} hasBackNavigation={true}>
            <div className="login-page">{content()}</div>
        </DefaultLayout>
    );
}

export default Login;
