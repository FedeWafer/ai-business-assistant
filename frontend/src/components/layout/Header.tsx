
import {
    AppBar,
    Toolbar,
    Typography,
    IconButton,
    Box,
    Tooltip,
} from "@mui/material";

import LightModeIcon from "@mui/icons-material/LightMode";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import MenuIcon from "@mui/icons-material/Menu";

import { useAppTheme } from "../../theme/ThemeContext";

interface HeaderProps {
    onMenuClick: () => void;
}

export default function Header({ onMenuClick }: HeaderProps) {
    const { mode, toggleTheme } = useAppTheme();

    return (
        <AppBar
            position="static"
            color="transparent"
            elevation={0}
            sx={{
                borderBottom: 1,
                borderColor: "divider",
                bgcolor: "background.paper",
            }}
        >
            <Toolbar sx={{ justifyContent: "space-between" }}>
                <Box sx = {{ display:"flex", alignItems:"center", gap:1}}>
                    <IconButton
                        onClick={onMenuClick}
                        sx={{ display: { xs: "inline-flex", md: "none" } }}
                        aria-label="Apri menu"
                    >
                        <MenuIcon />
                    </IconButton>

                    <Typography sx={{fontWeight:600}} color="text.primary">
                        Area di lavoro
                    </Typography>
                </Box>

                <Box sx={{display:"flex", alignItems:"center", gap:2}}>
                    <Tooltip title={mode === "light" ? "Tema scuro" : "Tema chiaro"}>
                        <IconButton onClick={toggleTheme} color="primary">
                            {mode === "light" ? <DarkModeIcon /> : <LightModeIcon />}
                        </IconButton>
                    </Tooltip>

                    <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ display: { xs: "none", sm: "block" } }}
                    >
                        Account demo
                    </Typography>
                </Box>
            </Toolbar>
        </AppBar>
    );
}
