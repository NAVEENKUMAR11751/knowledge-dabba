import React, { useEffect } from 'react';
import { createBrowserRouter, RouterProvider, useNavigate, useLocation } from 'react-router-dom';
import { useApp } from './context/AppContext';
import Layout from './components/Layout';
import Home from './pages/Home/Home';
import SaveData from './pages/SaveData/SaveData';
import Timetable from './pages/Timetable/Timetable';
import Revision from './pages/Revision/Revision';
import Reports from './pages/Reports/Reports';
import PrivacyPolicy from './pages/Legal/PrivacyPolicy';
import TermsOfService from './pages/Legal/TermsOfService';
import Support from './pages/Support/Support';
import Login from './pages/Login/Login';

// 🔒 Auth Guard Wrapper
const ProtectedRoute = ({ children }) => {
    const { isAuthenticated } = useApp();
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/login');
        }
    }, [isAuthenticated, navigate]);

    // If not authenticated, we render null (or a loader) while redirect happens
    if (!isAuthenticated) return null;

    return children;
};

const router = createBrowserRouter([
    {
        path: '/login',
        element: <Login />
    },
    {
        path: '/',
        element: (
            <ProtectedRoute>
                <Layout />
            </ProtectedRoute>
        ),
        children: [
            { path: '/', element: <Home /> },
            { path: '/home', element: <Home /> },
            { path: '/knowledge', element: <SaveData /> },
            { path: '/savedata', element: <SaveData /> },
            { path: '/timetable', element: <Timetable /> },
            { path: '/revision', element: <Revision /> },
            { path: '/reports', element: <Reports /> },
            { path: '/privacy', element: <PrivacyPolicy /> },
            { path: '/terms', element: <TermsOfService /> },
            { path: '/support', element: <Support /> },
            { path: '/settings', element: <div>Settings Page</div> },
        ],
    },
]);

export const AppRoutes = () => {
    return <RouterProvider router={router} />;
}
