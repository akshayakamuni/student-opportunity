import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import {
    AuthProvider,
    useAuth
} from "./context/AuthContext";

import MainLayout
    from "./layouts/MainLayout";

import LandingPage
    from "./pages/LandingPage";

import Login
    from "./pages/Login";

import Register
    from "./pages/Register";

import VerifyEmail
    from "./pages/VerifyEmail";

import ForgotPassword
    from "./pages/ForgotPassword";

import ResetPassword
    from "./pages/ResetPassword";

import Dashboard
    from "./pages/Dashboard";

import Profile
    from "./pages/Profile";

import Opportunities
    from "./pages/Opportunities";

import OpportunityDetails
    from "./pages/OpportunityDetails";

import Recommendations
    from "./pages/Recommendations";

import Preparation
    from "./pages/Preparation";

import PreparationOverview
    from "./pages/PreparationOverview";

import MockTests
    from "./pages/MockTests";

import MockTest
    from "./pages/MockTest";

import MockTestResult
    from "./pages/MockTestResult";

import InterviewPrep
    from "./pages/InterviewPrep";

import Applications
    from "./pages/Applications";

import Notifications
    from "./pages/Notifications";

import AdminOpportunities
    from "./pages/AdminOpportunities";

function ProtectedRoute({ children }) {
    const {
        user,
        loading,
        isAuthenticated
    } = useAuth();

    if (loading) {
        return (
            <div className="loading-state">
                Loading...
            </div>
        );
    }

    if (!isAuthenticated) {
        return (
            <Navigate
                to="/login"
                replace
            />
        );
    }

    if (
        user &&
        user.emailVerified === false
    ) {
        return (
            <Navigate
                to="/verify-email"
                replace
            />
        );
    }

    return children;
}

function AdminRoute({ children }) {
    const {
        user,
        loading,
        isAuthenticated
    } = useAuth();

    if (loading) {
        return (
            <div className="loading-state">
                Loading...
            </div>
        );
    }

    if (!isAuthenticated) {
        return (
            <Navigate
                to="/login"
                replace
            />
        );
    }

    if (user?.role !== "admin") {
        return (
            <Navigate
                to="/dashboard"
                replace
            />
        );
    }

    return children;
}

function HomeRedirect() {
    const {
        user,
        loading,
        isAuthenticated
    } = useAuth();

    if (loading) {
        return (
            <div className="loading-state">
                Loading...
            </div>
        );
    }

    if (isAuthenticated) {
        return (
            <Navigate
                to={
                    user?.role === "admin"
                        ? "/admin/opportunities"
                        : "/dashboard"
                }
                replace
            />
        );
    }

    return <LandingPage />;
}

function ProtectedLayoutRoute() {
    return (
        <ProtectedRoute>
            <MainLayout />
        </ProtectedRoute>
    );
}

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Routes>
                    <Route
                        path="/"
                        element={<HomeRedirect />}
                    />

                    <Route
                        path="/login"
                        element={<Login />}
                    />

                    <Route
                        path="/register"
                        element={<Register />}
                    />

                    <Route
                        path="/verify-email"
                        element={<VerifyEmail />}
                    />

                    <Route
                        path="/forgot-password"
                        element={<ForgotPassword />}
                    />

                    <Route
                        path="/reset-password"
                        element={<ResetPassword />}
                    />

                    <Route
                        element={<ProtectedLayoutRoute />}
                    >
                        <Route
                            path="/dashboard"
                            element={<Dashboard />}
                        />

                        <Route
                            path="/profile"
                            element={<Profile />}
                        />

                        <Route
                            path="/opportunities"
                            element={<Opportunities />}
                        />

                        <Route
                            path="/opportunities/:id"
                            element={<OpportunityDetails />}
                        />

                        <Route
                            path="/recommendations"
                            element={<Recommendations />}
                        />

                        <Route
                            path="/preparation"
                            element={<PreparationOverview />}
                        />

                        <Route
                            path="/preparation/:opportunityId"
                            element={<Preparation />}
                        />

                        <Route
                            path="/mock-tests"
                            element={<MockTests />}
                        />

                        <Route
                            path="/mock-tests/:id"
                            element={<MockTest />}
                        />

                        <Route
                            path="/mock-tests/:id/result"
                            element={<MockTestResult />}
                        />

                        <Route
                            path="/interview-prep"
                            element={<InterviewPrep />}
                        />

                        <Route
                            path="/applications"
                            element={<Applications />}
                        />

                        <Route
                            path="/notifications"
                            element={<Notifications />}
                        />
                    </Route>

                    <Route
                        path="/admin/opportunities"
                        element={
                            <AdminRoute>
                                <AdminOpportunities />
                            </AdminRoute>
                        }
                    />

                    <Route
                        path="*"
                        element={
                            <Navigate
                                to="/"
                                replace
                            />
                        }
                    />
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;
