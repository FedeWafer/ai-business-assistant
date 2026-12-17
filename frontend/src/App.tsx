import { BrowserRouter, Route, Routes } from "react-router-dom";
import CustomersPage from "./pages/CustomersPage"
import { AppThemeProvider } from "./theme/ThemeContext";
import DashboardLayout from "./layouts/DashboardLayout";
import DashboardPage from "./pages/DashboardPage";
import RequestPage from "./pages/RequestsPage";
import FollowUpsPage from "./pages/FollowUpsPage";

function App() {
  return (
    <AppThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<DashboardLayout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/customers" element={<CustomersPage />} />
            <Route path="/requests" element={<RequestPage/>}/>
            <Route path="/follow-ups" element={<FollowUpsPage/>}/>
          </Route>
        </Routes>
      </BrowserRouter>
    </AppThemeProvider>
  );
}

export default App
