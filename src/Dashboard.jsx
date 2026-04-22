
import Layout from "./components/Layout";
import { Outlet } from "react-router-dom";
import "./Dashboard.css"
export default function Dashboard() {
  return (
    <Layout>
      <Outlet />
    </Layout>
  );
}
