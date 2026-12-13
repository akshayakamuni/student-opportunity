const nodemailer = require("nodemailer");


/*
====================================================
SMTP CONFIGURATION
====================================================
*/

const smtpConfigured =
    Boolean(
        process.env.SMTP_HOST &&
        process.env.SMTP_PORT &&
        process.env.SMTP_USER &&
        process.env.SMTP_PASS &&
        process.env.EMAIL_FROM
    );


let transporter = null;


if (smtpConfigured) {

    transporter =
        nodemailer.createTransport({

            host:
                process.env.SMTP_HOST,

            port:
                Number(
                    process.env.SMTP_PORT
                ),

            secure:
                Number(
                    process.env.SMTP_PORT
                ) === 465,

            auth: {
                user:
                    process.env.SMTP_USER,

                pass:
                    process.env.SMTP_PASS
            }
        });

}


/*
====================================================
VERIFY SMTP CONNECTION
====================================================
*/

async function verifyEmailTransport() {

    if (!transporter) {

        console.warn(
            "SMTP is not configured. Email functionality is disabled."
        );

        return false;
    }

    try {

        await transporter.verify();

        console.log(
            "SMTP connection verified successfully."
        );

        return true;

    } catch (error) {

        console.error(
            "SMTP connection verification failed:",
            error.message
        );

        return false;
    }
}


/*
====================================================
GENERAL NOTIFICATION EMAIL
====================================================
*/

async function sendNotificationEmail({
    to,
    subject,
    message
}) {

    if (!transporter) {

        console.log(
            "SMTP is not configured. Notification email skipped."
        );

        return null;
    }


    if (!to) {

        throw new Error(
            "Recipient email is required"
        );
    }


    const info =
        await transporter.sendMail({

            from:
                process.env.EMAIL_FROM,

            to,

            subject,

            text:
                message,

            html: `
                <!DOCTYPE html>

                <html>

                <body
                    style="
                        margin:0;
                        padding:0;
                        background:#f4f7fb;
                        font-family:Arial,Helvetica,sans-serif;
                    "
                >

                    <div
                        style="
                            max-width:600px;
                            margin:40px auto;
                            background:#ffffff;
                            border-radius:14px;
                            overflow:hidden;
                            box-shadow:0 8px 30px rgba(0,0,0,0.08);
                        "
                    >

                        <div
                            style="
                                padding:22px 28px;
                                background:#123f73;
                                color:#ffffff;
                            "
                        >

                            <h2
                                style="
                                    margin:0;
                                    font-size:22px;
                                "
                            >
                                Oppora
                            </h2>

                        </div>


                        <div
                            style="
                                padding:30px;
                                color:#24364b;
                            "
                        >

                            <h3
                                style="
                                    margin-top:0;
                                "
                            >
                                ${subject}
                            </h3>

                            <p
                                style="
                                    line-height:1.7;
                                "
                            >
                                ${message}
                            </p>

                        </div>

                    </div>

                </body>

                </html>
            `
        });


    return info;
}


/*
====================================================
EMAIL VERIFICATION
====================================================
*/

async function sendVerificationEmail({
    to,
    token
}) {

    if (!transporter) {

        throw new Error(
            "SMTP is not configured for email verification"
        );
    }


    if (!to) {

        throw new Error(
            "Recipient email is required"
        );
    }


    if (!token) {

        throw new Error(
            "Verification token is required"
        );
    }


    const clientUrl =
        (
            process.env.CLIENT_URL ||
            "http://localhost:5173"
        ).replace(
            /\/$/,
            ""
        );


    const verificationUrl =
        `${clientUrl}/verify-email?token=${encodeURIComponent(
            token
        )}`;


    return transporter.sendMail({

        from:
            process.env.EMAIL_FROM,

        to,

        subject:
            "Verify your Oppora account",

        text:
            `
Welcome to Oppora!

Please verify your email address to activate your account.

Verify your email:
${verificationUrl}

This verification link will expire in 24 hours.

If you did not create an Oppora account, you can safely ignore this email.
            `.trim(),

        html:
            `
            <!DOCTYPE html>

            <html>

            <head>

                <meta charset="UTF-8" />

                <meta
                    name="viewport"
                    content="width=device-width, initial-scale=1.0"
                />

                <title>
                    Verify your Oppora account
                </title>

            </head>


            <body
                style="
                    margin:0;
                    padding:0;
                    background:#f3f7fc;
                    font-family:Arial,Helvetica,sans-serif;
                "
            >

                <div
                    style="
                        width:100%;
                        padding:40px 15px;
                        box-sizing:border-box;
                    "
                >

                    <div
                        style="
                            max-width:600px;
                            margin:0 auto;
                            background:#ffffff;
                            border-radius:18px;
                            overflow:hidden;
                            box-shadow:0 10px 35px rgba(22,57,93,0.10);
                        "
                    >

                        <div
                            style="
                                padding:28px 32px;
                                background:linear-gradient(
                                    135deg,
                                    #123f73,
                                    #1f70bd
                                );
                                color:#ffffff;
                            "
                        >

                            <div
                                style="
                                    font-size:25px;
                                    font-weight:800;
                                "
                            >
                                Oppora
                            </div>

                            <div
                                style="
                                    margin-top:5px;
                                    color:rgba(255,255,255,0.75);
                                    font-size:13px;
                                "
                            >
                                Student Opportunity Platform
                            </div>

                        </div>


                        <div
                            style="
                                padding:36px 32px;
                                color:#1b2b40;
                            "
                        >

                            <div
                                style="
                                    width:58px;
                                    height:58px;
                                    margin-bottom:20px;
                                    border-radius:50%;
                                    display:flex;
                                    align-items:center;
                                    justify-content:center;
                                    background:#edf6ff;
                                    color:#1757a6;
                                    font-size:28px;
                                "
                            >
                                ✉
                            </div>


                            <h1
                                style="
                                    margin:0 0 12px;
                                    font-size:27px;
                                    line-height:1.25;
                                    color:#14253d;
                                "
                            >
                                Verify your email
                            </h1>


                            <p
                                style="
                                    margin:0 0 16px;
                                    font-size:15px;
                                    line-height:1.7;
                                    color:#62728a;
                                "
                            >
                                Welcome to Oppora!
                                Please verify your email
                                address to activate your
                                account and start discovering
                                opportunities.
                            </p>


                            <div
                                style="
                                    margin:28px 0;
                                    text-align:center;
                                "
                            >

                                <a
                                    href="${verificationUrl}"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style="
                                        display:inline-block;
                                        padding:14px 24px;
                                        border-radius:10px;
                                        background:#1757a6;
                                        color:#ffffff;
                                        text-decoration:none;
                                        font-size:15px;
                                        font-weight:700;
                                    "
                                >
                                    Verify My Email
                                </a>

                            </div>


                            <p
                                style="
                                    margin:0 0 10px;
                                    font-size:13px;
                                    line-height:1.6;
                                    color:#7b899b;
                                "
                            >
                                This verification link will
                                expire in 24 hours.
                            </p>


                            <p
                                style="
                                    margin:20px 0 8px;
                                    font-size:13px;
                                    color:#7b899b;
                                "
                            >
                                If the button does not work,
                                copy and open this link:
                            </p>


                            <div
                                style="
                                    padding:12px;
                                    border-radius:8px;
                                    background:#f4f7fb;
                                    word-break:break-all;
                                    font-size:12px;
                                    line-height:1.5;
                                    color:#1757a6;
                                "
                            >
                                ${verificationUrl}
                            </div>


                            <p
                                style="
                                    margin-top:24px;
                                    font-size:13px;
                                    line-height:1.6;
                                    color:#8a97a8;
                                "
                            >
                                If you did not create an
                                Oppora account, you can safely
                                ignore this email.
                            </p>

                        </div>


                        <div
                            style="
                                padding:18px 32px;
                                border-top:1px solid #e8edf3;
                                background:#fafcfe;
                                color:#8a97a8;
                                font-size:12px;
                                text-align:center;
                            "
                        >
                            © Oppora — Student Opportunity Platform
                        </div>

                    </div>

                </div>

            </body>

            </html>
            `
    });
}


/*
====================================================
PASSWORD RESET EMAIL
====================================================
*/

async function sendPasswordResetEmail({
    to,
    token
}) {

    if (!transporter) {

        throw new Error(
            "SMTP is not configured for password reset"
        );
    }


    if (!to) {

        throw new Error(
            "Recipient email is required"
        );
    }


    if (!token) {

        throw new Error(
            "Password reset token is required"
        );
    }


    const clientUrl =
        (
            process.env.CLIENT_URL ||
            "http://localhost:5173"
        ).replace(
            /\/$/,
            ""
        );


    const resetUrl =
        `${clientUrl}/reset-password?token=${encodeURIComponent(
            token
        )}`;


    const info =
        await transporter.sendMail({

            from:
                process.env.EMAIL_FROM,

            to,

            subject:
                "Reset your Oppora password",

            text:
                `
We received a request to reset your Oppora password.

Reset your password:
${resetUrl}

This password reset link will expire in 15 minutes.

If you did not request a password reset, you can safely ignore this email.
                `.trim(),

            html:
                `
                <!DOCTYPE html>

                <html>

                <head>

                    <meta charset="UTF-8" />

                    <meta
                        name="viewport"
                        content="width=device-width, initial-scale=1.0"
                    />

                    <title>
                        Reset your Oppora password
                    </title>

                </head>


                <body
                    style="
                        margin:0;
                        padding:0;
                        background:#f3f7fc;
                        font-family:Arial,Helvetica,sans-serif;
                    "
                >

                    <div
                        style="
                            width:100%;
                            padding:40px 15px;
                            box-sizing:border-box;
                        "
                    >

                        <div
                            style="
                                max-width:600px;
                                margin:0 auto;
                                background:#ffffff;
                                border-radius:18px;
                                overflow:hidden;
                                box-shadow:0 10px 35px rgba(22,57,93,0.10);
                            "
                        >

                            <!-- HEADER -->

                            <div
                                style="
                                    padding:28px 32px;
                                    background:linear-gradient(
                                        135deg,
                                        #123f73,
                                        #1f70bd
                                    );
                                    color:#ffffff;
                                "
                            >

                                <div
                                    style="
                                        font-size:25px;
                                        font-weight:800;
                                    "
                                >
                                    Oppora
                                </div>

                                <div
                                    style="
                                        margin-top:5px;
                                        color:rgba(255,255,255,0.75);
                                        font-size:13px;
                                    "
                                >
                                    Student Opportunity Platform
                                </div>

                            </div>


                            <!-- CONTENT -->

                            <div
                                style="
                                    padding:36px 32px;
                                    color:#1b2b40;
                                "
                            >

                                <div
                                    style="
                                        width:58px;
                                        height:58px;
                                        margin-bottom:20px;
                                        border-radius:50%;
                                        display:flex;
                                        align-items:center;
                                        justify-content:center;
                                        background:#edf6ff;
                                        color:#1757a6;
                                        font-size:28px;
                                    "
                                >
                                    🔐
                                </div>


                                <h1
                                    style="
                                        margin:0 0 12px;
                                        font-size:27px;
                                        line-height:1.25;
                                        color:#14253d;
                                    "
                                >
                                    Reset your password
                                </h1>


                                <p
                                    style="
                                        margin:0 0 16px;
                                        font-size:15px;
                                        line-height:1.7;
                                        color:#62728a;
                                    "
                                >
                                    We received a request to
                                    reset the password for your
                                    Oppora account.
                                </p>


                                <div
                                    style="
                                        margin:28px 0;
                                        text-align:center;
                                    "
                                >

                                    <a
                                        href="${resetUrl}"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        style="
                                            display:inline-block;
                                            padding:14px 24px;
                                            border-radius:10px;
                                            background:#1757a6;
                                            color:#ffffff;
                                            text-decoration:none;
                                            font-size:15px;
                                            font-weight:700;
                                        "
                                    >
                                        Reset My Password
                                    </a>

                                </div>


                                <div
                                    style="
                                        padding:14px 16px;
                                        margin:20px 0;
                                        border-radius:10px;
                                        background:#fff7e6;
                                        color:#805d1f;
                                        font-size:13px;
                                        line-height:1.6;
                                    "
                                >
                                    This reset link will expire
                                    in 15 minutes for security.
                                </div>


                                <p
                                    style="
                                        margin:20px 0 8px;
                                        font-size:13px;
                                        color:#7b899b;
                                    "
                                >
                                    If the button does not work,
                                    copy and open this link:
                                </p>


                                <div
                                    style="
                                        padding:12px;
                                        border-radius:8px;
                                        background:#f4f7fb;
                                        word-break:break-all;
                                        font-size:12px;
                                        line-height:1.5;
                                        color:#1757a6;
                                    "
                                >
                                    ${resetUrl}
                                </div>


                                <p
                                    style="
                                        margin-top:24px;
                                        font-size:13px;
                                        line-height:1.6;
                                        color:#8a97a8;
                                    "
                                >
                                    If you did not request a
                                    password reset, you can
                                    safely ignore this email.
                                    Your current password will
                                    remain unchanged.
                                </p>

                            </div>


                            <!-- FOOTER -->

                            <div
                                style="
                                    padding:18px 32px;
                                    border-top:1px solid #e8edf3;
                                    background:#fafcfe;
                                    color:#8a97a8;
                                    font-size:12px;
                                    text-align:center;
                                "
                            >
                                © Oppora — Student Opportunity Platform
                            </div>

                        </div>

                    </div>

                </body>

                </html>
                `
        });


    console.log(
        `Password reset email sent to ${to}`
    );


    return info;
}


/*
====================================================
EXPORTS
====================================================
*/

module.exports = {

    sendNotificationEmail,

    sendVerificationEmail,

    sendPasswordResetEmail,

    verifyEmailTransport

};