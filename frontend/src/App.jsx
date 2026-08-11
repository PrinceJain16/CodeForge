import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Problems from './pages/Problems';
import Workspace from './pages/Workspace';
import AdminCreateProblem from './pages/AdminCreateProblem';
import Contests from './pages/Contests';
import CreateContest from './pages/CreateContest';
import ContestDetails from './pages/ContestDetails';

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<Navigate to="/login" />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/problems" element={<Problems />} />
                <Route path="/problem/:id" element={<Workspace />} />
                <Route path="/admin/create" element={<AdminCreateProblem />} />
                <Route path="/contests" element={<Contests />} />
                <Route path="/contests/create" element={<CreateContest />} />
                <Route path="/contests/:id" element={<ContestDetails />} />
            </Routes>
        </Router>
    );
}

export default App;