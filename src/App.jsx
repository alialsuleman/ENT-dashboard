
import { Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./Dashboard";
import Users from "./pages/Users";
import Admins from "./pages/Admins";
import Posts from "./pages/Posts";


import "./App.css";
import AdManagement from "./pages/AdManagement";
import Layout from "./components/Layout";
import CodeExamples from "./pages/CodeExamples";
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />

      <Route path="/dashboard" element={<Dashboard />}>
        <Route path="users" element={<Users />} />
        <Route path="admins" element={<Admins />} />
        <Route path="posts" element={<Posts />} />
        <Route path="code" element={<CodeExamples />} />

        <Route path="/dashboard/ads" element={

          <AdManagement />

        } />
      </Route>
    </Routes>
  );
}