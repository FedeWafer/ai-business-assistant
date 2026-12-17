
import {
    Box,
    Typography,
    List,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Divider,
    Drawer,
    useMediaQuery,
    useTheme,
} from "@mui/material";

import DashboardIcon from "@mui/icons-material/Dashboard";
import PeopleIcon from "@mui/icons-material/People";
import InboxIcon from "@mui/icons-material/Inbox";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import SettingsIcon from "@mui/icons-material/Settings";

import { NavLink } from "react-router-dom";

interface SidebarProps {
    mobileOpen: boolean;
    onClose: () => void;
}

const menuItems = [
    { label: "Dashboard", path: "/", icon: <DashboardIcon /> },
    { label: "Clienti", path: "/customers", icon: <PeopleIcon /> },
    { label: "Richieste", path: "/requests", icon: <InboxIcon /> },
    { label: "Assistente AI", path: "/assistant", icon: <SmartToyIcon /> },
    { label: "Impostazioni", path: "/settings", icon: <SettingsIcon /> },
];

export default function Sidebar({
    mobileOpen,
    onClose,
}: SidebarProps) {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("md"));

    const content = (
        <Box
            sx={{
                width: 250,
                height: "100%",
                bgcolor: "background.paper",
                p: 2,
            }}
        >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, p: 1, mb: 3 }}>
                <SmartToyIcon color="primary" fontSize="large" />
                <Typography variant="h6" sx= {{fontWeight: 800}}>
                    AI Business
                </Typography>
            </Box>

            <Divider sx={{ mb: 2 }} />

            <List sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
                {menuItems.map((item) => (
                    <ListItemButton
                        key={item.path}
                        component={NavLink}
                        to={item.path}
                        end={item.path === "/"}
                        onClick={isMobile ? onClose : undefined}
                        sx={{
                            borderRadius: 2,
                            color: "text.secondary",
                            "&.active": {
                                bgcolor: "action.selected",
                                color: "primary.main",
                                "& .MuiListItemIcon-root": {
                                    color: "primary.main",
                                },
                            },
                        }}
                    >
                        <ListItemIcon sx={{ minWidth: 40 }}>
                            {item.icon}
                        </ListItemIcon>

                        <ListItemText primary={item.label} />
                    </ListItemButton>
                ))}
            </List>
        </Box>
    );

    return (
        <Drawer
            variant={isMobile ? "temporary" : "permanent"}
            open={isMobile ? mobileOpen : true}
            onClose={onClose}
            ModalProps={{ keepMounted: true }}
            sx={{
                width: isMobile ? 0 : 250,
                flexShrink: 0,
                "& .MuiDrawer-paper": {
                    width: 250,
                    boxSizing: "border-box",
                    borderRight: 1,
                    borderColor: "divider",
                },
            }}
        >
            {content}
        </Drawer>
    );
}
