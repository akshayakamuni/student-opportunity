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

import {
    ThemeProvider
} from "./context/ThemeContext";

import LandingPage
    from "./pages/LandingPage";

import Login
    from "./pages/Login";

import VerifyEmail
    from "./pages/VerifyEmail";

import Register
    from "./pages/Register";

import Dashboard
    from "./pages/Dashboard";

import Opportunities
    from "./pages/Opportunities";

import OpportunityDetails
    from "./pages/OpportunityDetails";

import Recommendations
    from "./pages/Recommendations";

import Applications
    from "./pages/Applications";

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

import Notifications
    from "./pages/Notifications";

import Profile
    from "./pages/Profile";

import ProtectedRoute
    from "./components/ProtectedRoute";

import MainLayout
    from "./layouts/MainLayout";


/*
====================================================
HOME REDIRECT
====================================================

New visitor:
    / → Landing Page

Logged-in user:
    / → Dashboard
====================================================
*/

function HomeRedirect() {
    const {
        isAuthenticated,
        loading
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
                to="/dashboard"
                replace
            />
        );
    }

    return (
        <LandingPage />
    );
}


/*
====================================================
APP
====================================================
*/

function App() {
    return (
        <ThemeProvider>

            <BrowserRouter>

                <AuthProvider>

                    <Routes>

                        {/* =====================================
                            PUBLIC ROUTES
                        ===================================== */}

                        <Route
                            path="/"
                            element={
                                <HomeRedirect />
                            }
                        />

                        <Route
                            path="/login"
                            element={
                                <Login />
                            }
                        />

                        <Route
                            path="/verify-email"
                            element={
                                <VerifyEmail />
                            }
                        />

                        <Route
                            path="/register"
                            element={
                                <Register />
                            }
                        />


                        {/* =====================================
                            PROTECTED ROUTES
                        ===================================== */}

                        <Route
                            element={
                                <ProtectedRoute />
                            }
                        >

                            <Route
                                element={
                                    <MainLayout />
                                }
                            >

                                <Route
                                    path="/dashboard"
                                    element={
                                        <Dashboard />
                                    }
                                />

                                <Route
                                    path="/opportunities"
                                    element={
                                        <Opportunities />
                                    }
                                />

                                <Route
                                    path="/opportunities/:id"
                                    element={
                                        <OpportunityDetails />
                                    }
                                />

                                <Route
                                    path="/recommendations"
                                    element={
                                        <Recommendations />
                                    }
                                />

                                <Route
                                    path="/applications"
                                    element={
                                        <Applications />
                                    }
                                />

                                <Route
                                    path="/preparation"
                                    element={
                                        <PreparationOverview />
                                    }
                                />

                                <Route
                                    path="/preparation/:opportunityId"
                                    element={
                                        <Preparation />
                                    }
                                />

                                <Route
                                    path="/mock-tests"
                                    element={
                                        <MockTests />
                                    }
                                />

                                <Route
                                    path="/mock-tests/:id"
                                    element={
                                        <MockTest />
                                    }
                                />

                                <Route
                                    path="/mock-tests/:id/result"
                                    element={
                                        <MockTestResult />
                                    }
                                />

                                <Route
                                    path="/interview-prep"
                                    element={
                                        <InterviewPrep />
                                    }
                                />

                                <Route
                                    path="/notifications"
                                    element={
                                        <Notifications />
                                    }
                                />

                                <Route
                                    path="/profile"
                                    element={
                                        <Profile />
                                    }
                                />

                            </Route>

                        </Route>


                        {/* =====================================
                            FALLBACK
                        ===================================== */}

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

        </ThemeProvider>
    );
}

export default App;