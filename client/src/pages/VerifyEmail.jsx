import {
    useEffect,
    useState
} from "react";

import {
    Link,
    useLocation,
    useNavigate,
    useSearchParams
} from "react-router-dom";

import axios from "axios";


const API_URL =
    "http://localhost:5000/api/auth";


function VerifyEmail() {

    const [
        searchParams
    ] = useSearchParams();

    const location =
        useLocation();

    const navigate =
        useNavigate();


    const [
        status,
        setStatus
    ] = useState(
        "checking"
    );

    const [
        message,
        setMessage
    ] = useState(
        "Verifying your email..."
    );


    useEffect(() => {

        const token =
            searchParams.get(
                "token"
            );

        /*
        ==================================================
        No token

        This means the user reached this page after
        registration and should check their inbox.
        ==================================================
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
        ==================================================
        Verify token
        ==================================================
        */

        let cancelled =
            false;


        async function verifyEmail() {

            try {

                const response =
                    await axios.get(
                        `${API_URL}/verify-email`,
                        {
                            params: {
                                token
                            }
                        }
                    );


                if (cancelled) {
                    return;
                }


                setStatus(
                    "success"
                );


                setMessage(
                    response.data?.message ||
                    "Your email has been verified successfully."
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


        verifyEmail();


        return () => {
            cancelled = true;
        };

    }, [searchParams]);


    /*
    ==================================================
    SUCCESS
    ==================================================
    */

    if (status === "success") {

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
                            Your account is now
                            active. You can sign
                            in and start using
                            Oppora.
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
    ERROR
    ==================================================
    */

    if (status === "error") {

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
                            The link may have
                            expired or already
                            been used.
                        </p>

                        <div className="verify-actions">

                            <Link
                                to="/login"
                                className="secondary-button"
                            >
                                Back to Sign In
                            </Link>

                            <Link
                                to="/register"
                                className="primary-button"
                            >
                                Create New Account
                            </Link>

                        </div>

                    </div>

                </div>

            </div>

        );
    }


    /*
    ==================================================
    WAITING FOR EMAIL
    ==================================================
    */

    if (status === "waiting") {

        const email =
            location.state?.email;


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
                                Open the verification
                                email and click the
                                verification button.
                            </span>

                            <span>
                                Once verified, return
                                here and sign in.
                            </span>

                        </div>


                        <div className="verify-actions">

                            <Link
                                to="/login"
                                className="primary-button"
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
    CHECKING TOKEN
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