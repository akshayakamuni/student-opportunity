import {
    useEffect,
    useState
} from "react";

import {
    Link,
    useNavigate
} from "react-router-dom";

import {
    useAuth
} from "../context/AuthContext";

import {
    useTheme
} from "../context/useTheme";

import {
    getNotifications
} from "../services/notificationService";

function Navbar() {
    const {
        user,
        logout
    } = useAuth();

    const {
        theme,
        toggleTheme
    } = useTheme();

    const navigate =
        useNavigate();

    const [
        unreadCount,
        setUnreadCount
    ] = useState(0);

    useEffect(() => {
        let mounted = true;

        async function loadNotifications() {
            try {
                const data =
                    await getNotifications();

                if (mounted) {
                    setUnreadCount(
                        data.unreadCount || 0
                    );
                }
            } catch (error) {
                console.error(
                    "Failed to load notification count:",
                    error
                );
            }
        }

        loadNotifications();

        return () => {
            mounted = false;
        };
    }, []);

    function handleLogout() {
        logout();

        navigate("/login");
    }

    return (
        <header className="navbar">

            <div className="navbar-left">

                <Link
                    to="/dashboard"
                    className="navbar-logo"
                >
                    <span className="navbar-logo-mark">
                        SO
                    </span>

                    <span>
                        Student Opportunities
                    </span>
                </Link>

            </div>


            <div className="navbar-right">

                {/* THEME */}

                <button
                    type="button"
                    className="theme-toggle"
                    onClick={
                        toggleTheme
                    }
                    aria-label="Toggle theme"
                    title={
                        theme === "light"
                            ? "Switch to dark mode"
                            : "Switch to light mode"
                    }
                >
                    {theme === "light"
                        ? "🌙"
                        : "☀️"}
                </button>


                {/* NOTIFICATIONS */}

                <Link
                    to="/notifications"
                    className="navbar-notifications"
                    aria-label="Notifications"
                >
                    <span className="notification-icon">
                        🔔
                    </span>

                    {unreadCount > 0 && (
                        <span className="notification-badge">
                            {
                                unreadCount > 99
                                    ? "99+"
                                    : unreadCount
                            }
                        </span>
                    )}
                </Link>


                {/* PROFILE */}

                <Link
                    to="/profile"
                    className="navbar-profile"
                >
                    <span className="navbar-avatar">
                        {(
                            user?.name ||
                            "S"
                        )
                            .charAt(0)
                            .toUpperCase()}
                    </span>

                    <span className="navbar-profile-name">
                        {user?.name ||
                            "Student"}
                    </span>
                </Link>


                {/* LOGOUT */}

                <button
                    type="button"
                    onClick={
                        handleLogout
                    }
                    className="logout-button"
                >
                    Logout
                </button>

            </div>

        </header>
    );
}

export default Navbar;