import React, { useEffect } from "react";
import { QueryClient, QueryClientProvider } from "react-query";
import { Routes, Route, Navigate, Outlet, useNavigate, useLocation } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import RealEstateHeader from "./components/RealEstateHeader";
import PropertyTypesSection from "./components/PropertyTypesSection";
import AuthPage from "./components/AuthPage";
import AdminLogin from "./components/AdminLogin";
import AboutSection from "./components/AboutSection";
import ListingCarousel from "./components/ListingCarousel";
import LatestProjects from "./components/LatestProjects";
import RealEstateTeam from "./components/RealEstateTeam";
import PropertyCard from "./components/PropertyCard";
import Testimonials from "./components/Testimonials";
import Footer from "./components/Footer";
import PropertiesPage from "./components/PropertiesPage";
import Agents from "./components/Agents";
import ContactUs from "./components/ContactUs";
import Dashboard from "./components/Dashboard";

const queryClient = new QueryClient();

const MainLayout = () => (
  <div className="min-h-screen flex flex-col">
    <RealEstateHeader />
    <main className="flex-grow">
      <Outlet />
    </main>
    <Footer />
  </div>
);

const HomePage = () => (
  <>
    <PropertyTypesSection />
    <AboutSection />
    <ListingCarousel />
    <LatestProjects />
    <RealEstateTeam />
    <PropertyCard />
    <Testimonials />
  </>
);

// Start each new page at the top
const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

// Only hides the page. Your server must still check the token and admin role.
const RequireAdmin = () =>
  localStorage.getItem("token") ? <Outlet /> : <Navigate to="/admin/login" replace />;

const AdminLoginPage = () => {
  const navigate = useNavigate();
  return <AdminLogin onClose={() => navigate("/")} />;
};

const GoogleAuthCallback = () => {
  const navigate = useNavigate();
  const { search } = useLocation();

  useEffect(() => {
    const token = new URLSearchParams(search).get("token");

    if (token) {
      localStorage.setItem("token", token);
      // "replace" keeps the token URL out of the Back button history
      navigate("/admin/dashboard", { replace: true });
    } else {
      navigate("/auth", { replace: true });
    }
  }, [navigate, search]);

  return <p className="p-8 text-center text-gray-600">Signing you in…</p>;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <Toaster position="top-right" reverseOrder={false} />
    <ScrollToTop />
    <div className="w-full">
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/PropertiesPage" element={<PropertiesPage />} />
          <Route path="/agents" element={<Agents />} />
          <Route path="/ContactUs" element={<ContactUs />} />
          <Route element={<RequireAdmin />}>
            <Route path="/admin/dashboard" element={<Dashboard />} />
          </Route>
        </Route>

        <Route path="/dashboard" element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/auth/google/callback" element={<GoogleAuthCallback />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  </QueryClientProvider>
);

export default App;



