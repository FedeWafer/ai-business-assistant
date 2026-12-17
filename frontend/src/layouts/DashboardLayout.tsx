
import { Box } from "@mui/material";
import { Outlet } from "react-router-dom";

import Sidebar from "../components/layout/Sidebar";
import Header from "../components/layout/Header";
import { useState } from "react";

export default function DashboardLayout() {
    const [mobileOpen, setMobileOpen] = useState(false);
    return (
        <Box sx={{ display: "flex", minHeight: "100vh" }}>
            <Sidebar 
                mobileOpen={mobileOpen}
                onClose={() => setMobileOpen(false)} />

            <Box sx={{ flex: 1, minWidth: 0 }}>
                <Header onMenuClick={() => setMobileOpen(true)} />

                <Box
                    component="main"
                    sx={{
                        p: { xs: 2, md: 4 },
                        minHeight: "calc(100vh - 64px)",
                        bgcolor: "background.default",
                    }}
                >
                    <Outlet />
                </Box>
            </Box>
        </Box>
    );
}
