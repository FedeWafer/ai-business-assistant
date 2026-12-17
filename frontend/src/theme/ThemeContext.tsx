import { createTheme, CssBaseline, ThemeProvider } from "@mui/material";
import { createContext, useContext, useMemo, useState, type ReactNode } from "react";




type ThemeMode = "light" | "dark";

interface ThemeContextType {
    mode: ThemeMode;
    toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(
    undefined
);

export function useAppTheme() {
    const context = useContext(ThemeContext);

    if(!context){
        throw new Error("useAppTheme deve essere utilizzato dentro ThemeProvider")
    }

    return context;
}

interface Props{
    children: ReactNode;
}

export function AppThemeProvider({ children } : Props){
    const [mode, setMode] = useState<ThemeMode>(() => {
        return localStorage.getItem("theme") === "dark" ? "dark" : "light";
    });

    const toggleTheme = () => {
        setMode((current) => {
            const next = current === "light" ? "dark" : "light";
            localStorage.setItem("theme", next)
            return next;
        });
    };

    const theme = useMemo(
        () =>
            createTheme({
                palette: {
                    mode,
                    primary: {
                        main: "#8B5CF6",
                        light: "#A78BFA",
                        dark: "#6D28D9",
                    },
                    background:
                        mode === "light"
                            ? {
                                default: "#F7F7FB",
                                paper: "#FFFFFF",
                            }
                            : {
                                default: "#11111B",
                                paper: "#1C1C2A",
                            },
                },
                shape: {
                    borderRadius: 12,
                },
                typography: {
                    fontFamily: '"Inter", "Roboto", sans-serif',
                },
            }),
        [mode]
    );

    return (
        <ThemeContext.Provider value={{ mode, toggleTheme}}>
            <ThemeProvider theme={theme}>
                <CssBaseline/>
                {children}
            </ThemeProvider>
        </ThemeContext.Provider>

    );

}
