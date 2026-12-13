import {
    useEffect,
    useState
} from "react";

import {
    Link,
    useLocation,
    useSearchParams
} from "react-router-dom";

import {
    verifyEmail,
    resendVerificationEmail
} from "../services/authService";


function VerifyEmail() {

    const location =
        useLocation();

    const [
        searchParams
    ] = useSearchParams();


    /*
    ==================================================
    STATE
    ==================================================
    */

    const [
        status,
        setStatus
    ] = useState("checking");


    const [
        message,
        setMessage
    ] = useState(
        "Verifying your email..."
    );


    const [
        email,
        setEmail
    ] = useState(
        location.state?.email || ""
    );


    const [
        resending,
        setResending
    ] = useState(false);


    const [
        resendMessage,
        setResendMessage
    ] = useState("");


    const [
        resendSuccess,
        setResendSuccess
    ] = useState(false);


    /*
    ==================================================
    GET EMAIL FROM QUERY PARAMETER IF AVAILABLE
    ==================================================
    */

    useEffect(() => {

        const emailFromQuery =
            searchParams.get(
                "email"
            );

        if (
            emailFromQuery &&
            !email
        ) {
            setEmail(
                emailFromQuery
            );
        }

    }, [
        searchParams,
        email
    ]);


    /*
    ==================================================
    VERIFY EMAIL TOKEN
    ==================================================
    */

    useEffect(() => {

        const token =
            searchParams.get(
                "token"
            );


        /*
        ----------------------------------------------
        No token

        User has arrived here immediately after
        registration and needs to check their inbox.
        ----------------------------------------------
        */

        if (!token) {

            setStatus(
                "waiting"
            );

            setMessage(
                "Your account has been created. Please check your email and click the verification link to activate your account."
            );

            return;
        }


        /*
        ----------------------------------------------
        Token exists
        ----------------------------------------------
        */

        let cancelled =
            false;


        async function verify() {

            try {

                const data =
                    await verifyEmail(
                        token
                    );


                if (cancelled) {
                    return;
                }


                setStatus(
                    "success"
                );


                setMessage(
                    data?.message ||
                    "Email verified successfully. You can now sign in."
                );

            } catch (error) {

                if (cancelled) {
                    return;
                }


                console.error(
                    "Email verification failed:",
                    error
                );


                setStatus(
                    "error"
                );


                setMessage(
                    error.response?.data?.message ||
                    "This verification link is invalid or expired."
                );

            }
        }


        verify();


        return () => {

            cancelled = true;

        };

    }, [searchParams]);


    /*
    ==================================================
    RESEND VERIFICATION EMAIL
    ==================================================
    */

    async function handleResend() {

        setResendMessage(
            ""
        );

        setResendSuccess(
            false
        );


        const cleanEmail =
            email
                .trim()
                .toLowerCase();


        if (!cleanEmail) {

            setResendMessage(
                "We don't have your email address. Please register again."
            );

            return;
        }


        setResending(
            true
        );


        try {

            const data =
                await resendVerificationEmail(
                    cleanEmail
                );


            setResendSuccess(
                true
            );


            setResendMessage(
                data?.message ||
                "A new verification email has been sent."
            );


        } catch (error) {

            console.error(
                "Resend verification failed:",
                error
            );


            setResendSuccess(
                false
            );


            setResendMessage(
                error.response?.data?.message ||
                "Unable to resend the verification email. Please try again."
            );


        } finally {

            setResending(
                false
            );
        }
    }


    /*
    ==================================================
    SUCCESS SCREEN
    ==================================================
    */

    if (
        status === "success"
    ) {

        return (

            <div className="login-page">

                <div className="login-container">

                    <div className="login-card verify-card">

                        <div className="verify-icon success">
                            ✓
                        </div>


                        <h1>
                            Email Verified!
                        </h1>


                        <p>
                            {message}
                        </p>


                        <p>
                            Your Oppora account is
                            now active. You can
                            sign in and start
                            discovering opportunities.
                        </p>


                        <Link
                            to="/login"
                            className="primary-button verify-button"
                        >
                            Continue to Sign In
                        </Link>

                    </div>

                </div>

            </div>

        );
    }


    /*
    ==================================================
    ERROR SCREEN
    ==================================================
    */

    if (
        status === "error"
    ) {

        return (

            <div className="login-page">

                <div className="login-container">

                    <div className="login-card verify-card">

                        <div className="verify-icon error">
                            !
                        </div>


                        <h1>
                            Verification Failed
                        </h1>


                        <p>
                            {message}
                        </p>


                        <p>
                            Your verification link
                            may have expired or
                            already been used.
                        </p>


                        <div className="verification-info">

                            <strong>
                                Still haven't verified your email?
                            </strong>

                            <span>
                                Enter the registration email below
                                and we'll send you a fresh verification
                                link.
                            </span>

                        </div>


                        <div className="form-group verify-email-input">

                            <label htmlFor="verification-email">
                                Email
                            </label>

                            <input
                                id="verification-email"
                                type="email"
                                value={email}
                                onChange={
                                    event =>
                                        setEmail(
                                            event.target.value
                                        )
                                }
                                placeholder="you@example.com"
                            />

                        </div>


                        <button
                            type="button"
                            className="primary-button verify-button"
                            onClick={
                                handleResend
                            }
                            disabled={
                                resending
                            }
                        >

                            {resending
                                ? "Sending..."
                                : "Resend Verification Email"}

                        </button>


                        {resendMessage && (

                            <p
                                className={
                                    resendSuccess
                                        ? "resend-message success"
                                        : "resend-message error"
                                }
                            >
                                {resendMessage}
                            </p>

                        )}


                        <div className="verify-actions">

                            <Link
                                to="/login"
                                className="secondary-button"
                            >
                                Back to Sign In
                            </Link>


                            <Link
                                to="/register"
                                className="secondary-button"
                            >
                                Register Again
                            </Link>

                        </div>

                    </div>

                </div>

            </div>

        );
    }


    /*
    ==================================================
    WAITING FOR EMAIL SCREEN
    ==================================================
    */

    if (
        status === "waiting"
    ) {

        return (

            <div className="login-page">

                <div className="login-container">

                    <div className="login-card verify-card">

                        <div className="verify-icon">
                            ✉
                        </div>


                        <h1>
                            Check Your Email
                        </h1>


                        <p>
                            {message}
                        </p>


                        {email && (

                            <div className="verification-email">
                                {email}
                            </div>

                        )}


                        <div className="verification-info">

                            <strong>
                                What's next?
                            </strong>

                            <span>
                                1. Open the verification
                                email we sent you.
                            </span>

                            <span>
                                2. Click the
                                <strong>
                                    {" "}Verify My Email{" "}
                                </strong>
                                button.
                            </span>

                            <span>
                                3. Return to Oppora
                                and sign in.
                            </span>

                        </div>


                        <button
                            type="button"
                            className="primary-button verify-button"
                            onClick={
                                handleResend
                            }
                            disabled={
                                resending ||
                                !email
                            }
                        >

                            {resending
                                ? "Sending..."
                                : "Resend Verification Email"}

                        </button>


                        {resendMessage && (

                            <p
                                className={
                                    resendSuccess
                                        ? "resend-message success"
                                        : "resend-message error"
                                }
                            >
                                {resendMessage}
                            </p>

                        )}


                        <div className="verify-actions">

                            <Link
                                to="/login"
                                className="secondary-button"
                            >
                                Go to Sign In
                            </Link>


                            <Link
                                to="/register"
                                className="secondary-button"
                            >
                                Register Again
                            </Link>

                        </div>

                    </div>

                </div>

            </div>

        );
    }


    /*
    ==================================================
    CHECKING TOKEN SCREEN
    ==================================================
    */

    return (

        <div className="login-page">

            <div className="login-container">

                <div className="login-card verify-card">

                    <div className="verification-spinner">

                        <div />

                    </div>


                    <h1>
                        Verifying Email
                    </h1>


                    <p>
                        {message}
                    </p>

                </div>

            </div>

        </div>

    );
}


export default VerifyEmail;