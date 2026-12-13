import {
    useState
} from "react";

import {
    Link
} from "react-router-dom";

import {
    forgotPassword
} from "../services/authService";


function ForgotPassword() {

    const [
        email,
        setEmail
    ] = useState("");

    const [
        error,
        setError
    ] = useState("");

    const [
        message,
        setMessage
    ] = useState("");

    const [
        loading,
        setLoading
    ] = useState(false);


    async function handleSubmit(event) {

        event.preventDefault();

        setError("");
        setMessage("");
        setLoading(true);


        try {

            const data =
                await forgotPassword(
                    email.trim().toLowerCase()
                );


            setMessage(
                data?.message ||
                "If an account exists with this email, a password reset link has been sent."
            );


            setEmail("");

        } catch (error) {

            console.error(
                "Forgot password failed:",
                error
            );


            setError(
                error.response?.data?.message ||
                "Unable to process your request. Please try again."
            );

        } finally {

            setLoading(false);
        }
    }


    return (

        <div className="login-page">

            <div className="login-container">

                <div className="login-card">

                    <div className="verify-icon">
                        🔐
                    </div>


                    <h1>
                        Forgot Password?
                    </h1>


                    <p>
                        Enter the email address
                        associated with your Oppora
                        account and we'll send you
                        a password reset link.
                    </p>


                    {error && (

                        <div
                            className="error-message"
                            role="alert"
                        >
                            {error}
                        </div>

                    )}


                    {message && (

                        <div
                            className="success-message"
                            role="status"
                        >
                            {message}
                        </div>

                    )}


                    <form
                        onSubmit={
                            handleSubmit
                        }
                    >

                        <div className="form-group">

                            <label htmlFor="forgot-email">
                                Email
                            </label>

                            <input
                                id="forgot-email"
                                type="email"
                                value={email}
                                onChange={
                                    event =>
                                        setEmail(
                                            event.target.value
                                        )
                                }
                                placeholder="you@example.com"
                                autoComplete="email"
                                required
                            />

                        </div>


                        <button
                            type="submit"
                            disabled={
                                loading
                            }
                        >

                            {loading
                                ? "Sending..."
                                : "Send Reset Link"}

                        </button>

                    </form>


                    <p className="auth-switch">

                        Remember your password?{" "}

                        <Link to="/login">
                            Back to Sign In
                        </Link>

                    </p>

                </div>

            </div>

        </div>

    );
}


export default ForgotPassword;