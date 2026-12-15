import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { PublicLayout } from "./components/layout/PublicLayout.jsx";
import { AppLayout } from "./components/layout/AppLayout.jsx";
import { GuestRoute, ProtectedRoute } from "./components/layout/ProtectedRoute.jsx";
import { LandingPage } from "./pages/public/LandingPage.jsx";
import { InternshipsPage } from "./pages/public/InternshipsPage.jsx";
import { InternshipDetailsPage } from "./pages/public/InternshipDetailsPage.jsx";
import { LoginPage } from "./pages/public/LoginPage.jsx";
import { RegisterPage } from "./pages/public/RegisterPage.jsx";
import { NotFoundPage } from "./pages/public/NotFoundPage.jsx";
import { StudentDashboardPage } from "./pages/student/StudentDashboardPage.jsx";
import { StudentProfilePage } from "./pages/student/StudentProfilePage.jsx";
import { RecommendationsPage } from "./pages/student/RecommendationsPage.jsx";
import { MyApplicationsPage } from "./pages/student/MyApplicationsPage.jsx";
import { CompanyDashboardPage } from "./pages/company/CompanyDashboardPage.jsx";
import { CompanyProfilePage } from "./pages/company/CompanyProfilePage.jsx";
import { CompanyInternshipsPage } from "./pages/company/CompanyInternshipsPage.jsx";
import { InternshipFormPage } from "./pages/company/InternshipFormPage.jsx";
import { ApplicantsPage } from "./pages/company/ApplicantsPage.jsx";
import { ApplicationDetailsPage } from "./pages/shared/ApplicationDetailsPage.jsx";
import { MessagesPage } from "./pages/shared/MessagesPage.jsx";

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

const App = () => (
  <>
    <ScrollToTop />
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/internships" element={<InternshipsPage />} />
        <Route path="/internships/:id" element={<InternshipDetailsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      <Route
        path="/login"
        element={
          <GuestRoute>
            <LoginPage />
          </GuestRoute>
        }
      />
      <Route
        path="/register"
        element={
          <GuestRoute>
            <RegisterPage />
          </GuestRoute>
        }
      />

      <Route path="/student" element={<ProtectedRoute allowedRoles={["student"]} />}>
        <Route element={<AppLayout />}>
          <Route index element={<Navigate to="/student/dashboard" replace />} />
          <Route path="dashboard" element={<StudentDashboardPage />} />
          <Route path="recommendations" element={<RecommendationsPage />} />
          <Route path="applications" element={<MyApplicationsPage />} />
          <Route path="applications/:id" element={<ApplicationDetailsPage />} />
          <Route path="messages" element={<MessagesPage />} />
          <Route path="profile" element={<StudentProfilePage />} />
        </Route>
      </Route>

      <Route path="/company" element={<ProtectedRoute allowedRoles={["company"]} />}>
        <Route element={<AppLayout />}>
          <Route index element={<Navigate to="/company/dashboard" replace />} />
          <Route path="dashboard" element={<CompanyDashboardPage />} />
          <Route path="internships" element={<CompanyInternshipsPage />} />
          <Route path="internships/new" element={<InternshipFormPage />} />
          <Route path="internships/:id/edit" element={<InternshipFormPage />} />
          <Route path="internships/:internshipId/applicants" element={<ApplicantsPage />} />
          <Route path="applicants" element={<ApplicantsPage />} />
          <Route path="applications/:id" element={<ApplicationDetailsPage />} />
          <Route path="messages" element={<MessagesPage />} />
          <Route path="profile" element={<CompanyProfilePage />} />
        </Route>
      </Route>
    </Routes>
  </>
);

export default App;
