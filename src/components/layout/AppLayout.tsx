
import { Outlet } from "react-router";
import Sidebar from "./Sidebar";

type AppLayoutProps = {
  onLogout: () => void;
};

function AppLayout({ onLogout }: AppLayoutProps) {
  return (
    <div className="app-shell">
      <Sidebar onLogout={onLogout} />
      <Outlet />
    </div>
  );
}

export default AppLayout;
