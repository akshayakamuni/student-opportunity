import {
    useState
} from "react";

import {
    NavLink
} from "react-router-dom";

function Sidebar() {
    const [
        mobileOpen,
        setMobileOpen
    ] = useState(false);

    const links = [
        {
            path: "/dashboard",
            label: "Dashboard",
            icon: "🏠"
        },
        {
            path: "/opportunities",
            label: "Opportunities",
            icon: "💼"
        },
        {
            path: "/recommendations",
            label: "Recommendations",
            icon: "✨"
        },
        {
            path: "/applications",
            label: "Applications",
            icon: "📋"
        },
        {
            path: "/preparation",
            label: "Preparation",
            icon: "📚"
        },
        {
            path: "/mock-tests",
            label: "Mock Tests",
            icon: "📝"
        },
        {
            path: "/interview-prep",
            label: "Interview Prep",
            icon: "🎯"
        },
        {
            path: "/notifications",
            label: "Notifications",
            icon: "🔔"
        },
        {
            path: "/profile",
            label: "Profile",
            icon: "👤"
        }
    ];

    function closeMobileMenu() {
        setMobileOpen(false);
    }

    return (
        <>
            <button
                type="button"
                className="mobile-menu-button"
                onClick={() =>
                    setMobileOpen(
                        current =>
                            !current
                    )
                }
                aria-label="Toggle navigation"
            >
                ☰
            </button>

            {mobileOpen && (
                <div
                    className="mobile-menu-overlay"
                    onClick={
                        closeMobileMenu
                    }
                />
            )}

            <aside
                className={
                    mobileOpen
                        ? "sidebar mobile-open"
                        : "sidebar"
                }
            >

                <div className="sidebar-mobile-header">

                    <strong>
                        Navigation
                    </strong>

                    <button
                        type="button"
                        onClick={
                            closeMobileMenu
                        }
                        aria-label="Close navigation"
                    >
                        ×
                    </button>

                </div>

                <nav>

                    {links.map(
                        link => (
                            <NavLink
                                key={
                                    link.path
                                }
                                to={
                                    link.path
                                }
                                onClick={
                                    closeMobileMenu
                                }
                                className={({
                                    isActive
                                }) =>
                                    isActive
                                        ? "sidebar-link active"
                                        : "sidebar-link"
                                }
                            >

                                <span>
                                    {
                                        link.icon
                                    }
                                </span>

                                <span>
                                    {
                                        link.label
                                    }
                                </span>

                            </NavLink>
                        )
                    )}

                </nav>

            </aside>
        </>
    );
}

export default Sidebar;