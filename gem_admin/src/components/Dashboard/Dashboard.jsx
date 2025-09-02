import "./Dashboard.css";

import React, { useState } from "react";
import { Route, Routes } from "react-router-dom";

import AdminContactMessages from "../List/AdminContactMessages/AdminContactMessages";
import AdminDashboard from "../List/AdminDashboard/AdminDashboard";
import ManagementDashboard from "../List/Product/ManagementDashboard";
import Navbar from "../Navbar/Navbar";
import OrderManagement from "../List/Order/OrderManagement";
import Sidebar from "../Sidebar/Sidebar";
import UsersList from "../List/User/UsersList";

const Dashboard = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const toggleSidebar = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  return (
    <div className="dashboard">
      <Navbar />
      <Sidebar collapsed={sidebarCollapsed} toggleSidebar={toggleSidebar} />
      <div
        className="dashboard-content"
        style={{
          marginLeft: sidebarCollapsed ? "80px" : "220px",
          width: `calc(100% - ${sidebarCollapsed ? "80px" : "220px"})`,
        }}
      >
        <div className="dashboard-main">
          <Routes>
            <Route path="products" element={<ManagementDashboard />} />
            <Route path="users" element={<UsersList />} />
            <Route path="orders" element={<OrderManagement />} />
            <Route path="contact" element={<AdminContactMessages />} />
            <Route path="analysis" element={<AdminDashboard />} />
            
            
          </Routes>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;