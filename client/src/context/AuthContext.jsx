/* eslint-disable react-refresh/only-export-components */

import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import {
    loginUser,
    logoutUser,
    getCurrentUser
} from "../services/authService";

const AuthContext =
    createContext(null);

export function AuthProvider({
    children
}) {
    const [user, setUser] =
        useState(() => {
            const storedUser =
                localStorage.getItem("user");

            if (!storedUser) {
                return null;
            }

            try {
                return JSON.parse(
                    storedUser
                );
            } catch {
                return null;
            }
        });

    const [token, setToken] =
        useState(() =>
            localStorage.getItem("token")
        );

    const [loading, setLoading] =
        useState(true);

    useEffect(() => {
        let cancelled = false;

        async function restoreSession() {
            const storedToken =
                localStorage.getItem("token");

            if (!storedToken) {
                if (!cancelled) {
                    setLoading(false);
                }

                return;
            }

            try {
                const data =
                    await getCurrentUser();

                if (cancelled) {
                    return;
                }

                const currentUser =
                    data.user || data;

                setUser(currentUser);

                localStorage.setItem(
                    "user",
                    JSON.stringify(
                        currentUser
                    )
                );
            } catch (error) {
                if (cancelled) {
                    return;
                }

                console.error(
                    "Session restoration failed:",
                    error
                );

                logoutUser();

                setUser(null);
                setToken(null);
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        restoreSession();

        return () => {
            cancelled = true;
        };
    }, []);

    async function login(
        credentials
    ) {
        const data =
            await loginUser(
                credentials
            );

        if (!data.token) {
            throw new Error(
                "Login response did not contain a token"
            );
        }

        localStorage.setItem(
            "token",
            data.token
        );

        setToken(data.token);

        let currentUser =
            data.user || null;

        if (!currentUser) {
            const profile =
                await getCurrentUser();

            currentUser =
                profile.user ||
                profile;
        }

        if (currentUser) {
            localStorage.setItem(
                "user",
                JSON.stringify(
                    currentUser
                )
            );

            setUser(currentUser);
        }

        return data;
    }

    function logout() {
        logoutUser();

        setUser(null);
        setToken(null);
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                loading,
                isAuthenticated:
                    Boolean(token),
                login,
                logout,
                setUser
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context =
        useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth must be used inside AuthProvider"
        );
    }

    return context;
}