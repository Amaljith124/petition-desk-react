import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import PrivateRoute from './routes/PrivateRoute';
import PublicRoute from './routes/PublicRoute';
import RoleRoute from './routes/RoleRoute';
import PublicLayout from './components/layout/PublicLayout';
import EmployeeLayout from './components/layout/EmployeeLayout';
import AdminLayout from './components/layout/AdminLayout';
import Home from './pages/public/Home';
import Submit from './pages/public/Submit';
import Chat from './pages/public/Chat';
import Track from './pages/public/Track';
import Login from './pages/employee/Login';
import Dashboard from './pages/employee/Dashboard';
import Petitions from './pages/employee/Petitions';
import PetitionDetail from './pages/employee/PetitionDetail';
import Employees from './pages/employee/Employees';
import Chats from './pages/employee/Chats';
import OfficeDocument from './pages/employee/OfficeDocument';
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminEntity from './pages/admin/AdminEntity';
import AdminPetitions from './pages/admin/AdminPetitions';
import AdminSessions from './pages/admin/AdminSessions';
import AdminJobs from './pages/admin/AdminJobs';
import ErrorPage from './pages/error/ErrorPage';
import NotFound from './pages/error/NotFound';

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route element={<PublicLayout />}>
                    <Route path="/" element={<Home />} />
                    <Route path="/submit" element={<Submit />} />
                    <Route path="/chat" element={<Chat />} />
                    <Route path="/track" element={<Track />} />
                </Route>

                <Route
                    path="/employee/login"
                    element={
                        <PublicRoute area="employee">
                            <Login />
                        </PublicRoute>
                    }
                />
                <Route path="/employee" element={<PrivateRoute area="employee" />}>
                    <Route element={<EmployeeLayout />}>
                        <Route index element={<Dashboard />} />
                        <Route path="petitions" element={<Petitions />} />
                        <Route path="petitions/:petitionId" element={<PetitionDetail />} />
                        <Route
                            path="employees"
                            element={
                                <RoleRoute roles={['GM']}>
                                    <Employees />
                                </RoleRoute>
                            }
                        />
                        <Route
                            path="chats"
                            element={
                                <RoleRoute roles={['GM']}>
                                    <Chats />
                                </RoleRoute>
                            }
                        />
                        <Route
                            path="office-document"
                            element={
                                <RoleRoute roles={['GM']}>
                                    <OfficeDocument />
                                </RoleRoute>
                            }
                        />
                    </Route>
                </Route>

                <Route
                    path="/admin/login"
                    element={
                        <PublicRoute area="admin">
                            <AdminLogin />
                        </PublicRoute>
                    }
                />
                <Route path="/admin" element={<PrivateRoute area="admin" />}>
                    <Route element={<AdminLayout />}>
                        <Route index element={<AdminDashboard />} />
                        <Route path="manage/:entity" element={<AdminEntity />} />
                        <Route path="petitions" element={<AdminPetitions />} />
                        <Route path="sessions" element={<AdminSessions />} />
                        <Route path="jobs" element={<AdminJobs />} />
                    </Route>
                </Route>

                <Route path="/error" element={<ErrorPage />} />
                <Route path="*" element={<NotFound />} />
            </Routes>
        </BrowserRouter>
    );
}
