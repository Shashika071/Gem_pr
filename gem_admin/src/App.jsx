import { Navigate, Route, BrowserRouter as Router, Routes } from "react-router-dom";

import Dashboard from "./components/Dashboard/Dashboard";
import Login from "./components/Login/Login";
import ProtectedRoute from "./components/ProtectedRoute/ProtectedRoute";
import React from "react";

const App = () => {
  return (
    <Router>
      <Routes>
        <Route
          path="/login"
          element={localStorage.getItem("token") ? <Navigate to="/dashboard" /> : <Login />}
        />
        <Route
          path="/dashboard/*"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route path="/" element={<Navigate to="/dashboard" />} />
        <Route path="*" element={<Navigate to="/dashboard" />} />
        
      </Routes>
    </Router>
  );
};

export default App;