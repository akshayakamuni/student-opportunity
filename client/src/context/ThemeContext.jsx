import {
    useEffect,
    useState
} from "react";

import ThemeContext
    from "./ThemeContextValue";

export function ThemeProvider({
    children
}) {
    const [
        theme,
        setTheme
    ] = useState(() => {
        const savedTheme =
            localStorage.getItem(
                "theme"
            );

        if (
            savedTheme === "dark" ||
            savedTheme === "light"
        ) {
            return savedTheme;
        }

        return "light";
    });

    useEffect(() => {
        document.documentElement.setAttribute(
            "data-theme",
            theme
        );

        localStorage.setItem(
            "theme",
            theme
        );
    }, [theme]);

    function toggleTheme() {
        setTheme(
            currentTheme =>
                currentTheme === "light"
                    ? "dark"
                    : "light"
        );
    }

    return (
        <ThemeContext.Provider
            value={{
                theme,
                toggleTheme,
                isDark:
                    theme === "dark"
            }}
        >
            {children}
        </ThemeContext.Provider>
    );
}

