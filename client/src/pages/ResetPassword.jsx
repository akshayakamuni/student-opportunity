import {
    useEffect,
    useState
} from "react";

import {
    Link,
    useNavigate,
    useSearchParams
} from "react-router-dom";

import {
    resetPassword
} from "../services/authService";


function ResetPassword() {

    const navigate =
        useNavigate();

    const [
        searchParams
    ] = useSearchParams();


    const [
        token,
        setToken
    ] = useState("");


    const [
        password,
        setPassword
    ] = useState("");


    const [
        confirmPassword,
        setConfirmPassword
    ] = useState("");


    const [
        error,
        setError
    ] = useState("");


    const [
        success,
        setSuccess
    ] = useState("");


    const [
        loading,
        setLoading
    ] = useState(false);


    useEffect(() => {

        const resetToken =
            searchParams.get(
                "token"
            );

        if (resetToken) {

            setToken(
                resetToken
            );

        } else {

            setError(
                "Password reset token is missing."
            );
        }

    }, [searchParams]);


    async function handleSubmit(
        event
    ) {

        event.preventDefault();

        setError("");
        setSuccess("");


        if (!token) {

            setError(
                "This password reset link is invalid."
            );

            return;
        }


        if (
            password.length < 6
        ) {

            setError(
                "Password must be at least 6 characters long."
            );

            return;
        }


        if (
            password !==
            confirmPassword
        ) {

            setError(
                "Passwords do not match."
            );

            return;
        }


        setLoading(true);


        try {

            const data =
                await resetPassword(
                    token,
                    password
                );


            setSuccess(
                data?.message ||
                "Password reset successfully. You can now sign in."
            );


            setPassword("");
            setConfirmPassword("");


            /*
            Give the user a moment to read
            the success message, then take
            them to login.
            */

            setTimeout(() => {

                navigate(
                    "/login"
                );

            }, 1800);


        } catch (error) {

            console.error(
                "Password reset failed:",
                error
            );


            setError(
                error.response?.data?.message ||
                "Unable to reset your password. The link may have expired."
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
                        Reset Password
                    </h1>


                    <p>
                        Create a new password for
                        your Oppora account.
                    </p>


                    {error && (

                        <div
                            className="error-message"
                            role="alert"
                        >
                            {error}
                        </div>

                    )}


                    {success && (

                        <div
                            className="success-message"
                            role="status"
                        >
                            {success}
                        </div>

                    )}


                    {!success && (

                        <form
                            onSubmit={
                                handleSubmit
                            }
                        >

                            {/* NEW PASSWORD */}

                            <div className="form-group">

                                <label htmlFor="new-password">
                                    New Password
                                </label>

                                <input
                                    id="new-password"
                                    type="password"
                                    value={
                                        password
                                    }
                                    onChange={
                                        event =>
                                            setPassword(
                                                event.target.value
                                            )
                                    }
                                    placeholder="Enter new password"
                                    autoComplete="new-password"
                                    minLength={6}
                                    required
                                />

                                <small>
                                    Password must be at least
                                    6 characters long.
                                </small>

                            </div>


                            {/* CONFIRM PASSWORD */}

                            <div className="form-group">

                                <label htmlFor="confirm-password">
                                    Confirm Password
                                </label>

                                <input
                                    id="confirm-password"
                                    type="password"
                                    value={
                                        confirmPassword
                                    }
                                    onChange={
                                        event =>
                                            setConfirmPassword(
                                                event.target.value
                                            )
                                    }
                                    placeholder="Confirm your new password"
                                    autoComplete="new-password"
                                    minLength={6}
                                    required
                                />

                            </div>


                            {/* SUBMIT */}

                            <button
                                type="submit"
                                disabled={
                                    loading ||
                                    !token
                                }
                            >

                                {loading
                                    ? "Resetting Password..."
                                    : "Reset Password"}

                            </button>

                        </form>

                    )}


                    {success && (

                        <p className="auth-switch">
                            Redirecting you to{" "}
                            <Link to="/login">
                                Sign In
                            </Link>
                            ...
                        </p>

                    )}


                    {!success && (

                        <p className="auth-switch">

                            Remember your password?{" "}

                            <Link to="/login">
                                Back to Sign In
                            </Link>

                        </p>

                    )}

                </div>

            </div>

        </div>

    );
}


export default ResetPassword;