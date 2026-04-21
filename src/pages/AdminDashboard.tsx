import { useState } from "react";
import AdminLayout, { type AdminPage } from "../components/AdminLayout";

// Sub-pages
import DashboardHome from "./Admin/DashboardHome";
import Students from "./Admin/Students";
import Teachers from "./Admin/Teacher";
import Classrooms from "./Admin/Classrooms";
import Events from "./Admin/Events";
import Salary from "./Admin/Salary";

const PAGE_TITLES: Record<AdminPage, string> = {
  dashboard:  "Dashboard",
  students:   "Students",
  teachers:   "Teachers",
  classrooms: "Classrooms",
  events:     "Events Calendar",
  salary:     "Salary Management",
};

const AdminDashboard = () => {
  const [activePage, setActivePage] = useState<AdminPage>("dashboard");

  const renderPage = () => {
    switch (activePage) {
      case "dashboard":  return <DashboardHome />;
      case "students":   return <Students />;
      case "teachers":   return <Teachers />;
      case "classrooms": return <Classrooms />;
      case "events":     return <Events />;
      case "salary":     return <Salary />;
    }
  };

  return (
    <AdminLayout
      activePage={activePage}
      onNavigate={setActivePage}
      pageTitle={PAGE_TITLES[activePage]}
    >
      {renderPage()}
    </AdminLayout>
  );
};

export default AdminDashboard;