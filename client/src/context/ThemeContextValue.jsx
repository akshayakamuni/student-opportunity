
import {
    createContext,
    useEffect,
    useMemo,
    useState
} from "react";

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
    const [theme, setTheme] = useState(() => {
        try {
            return localStorage.getItem("oppora-theme") === "dark"
                ? "dark"
                : "light";
        } catch {
            return "light";
        }
    });

    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme);

        try {
            localStorage.setItem("oppora-theme", theme);
        } catch (error) {
            console.warn("Could not save theme preference:", error);
        }
    }, [theme]);

    const toggleTheme = () => {
        setTheme((currentTheme) =>
            currentTheme === "light" ? "dark" : "light"
        );
    };

    const contextValue = useMemo(
        () => ({
            theme,
            toggleTheme,
            setTheme
        }),
        [theme]
    );

    return (
        <ThemeContext.Provider value={contextValue}>
            {children}
        </ThemeContext.Provider>
    );
}

export default ThemeContext;
