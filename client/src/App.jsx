import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import { Navbar } from './components/Navbar.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { OrgLoginPage } from './pages/OrgLoginPage.jsx';
import { OrgRegisterPage } from './pages/OrgRegisterPage.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { EventStudioPage } from './pages/EventStudioPage.jsx';
import { EventManagePage } from './pages/EventManagePage.jsx';
import { PublicEventPage } from './pages/PublicEventPage.jsx';
import { RegistrationSuccessPage } from './pages/RegistrationSuccessPage.jsx';
import { AdminLoginPage } from './pages/AdminLoginPage.jsx';
import { AdminDashboardPage } from './pages/AdminDashboardPage.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Navbar />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<OrgLoginPage />} />
            <Route path="/register" element={<OrgRegisterPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/studio/new" element={<EventStudioPage />} />
            <Route path="/studio/:eventId" element={<EventStudioPage />} />
            <Route path="/events/:eventId/manage" element={<EventManagePage />} />
            <Route path="/event/:slug" element={<PublicEventPage />} />
            <Route
              path="/event/:slug/confirmation/:registrationId"
              element={<RegistrationSuccessPage />}
            />
            <Route path="/pass/:registrationId" element={<RegistrationSuccessPage />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin" element={<AdminDashboardPage />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
