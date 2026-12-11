
import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router";

import AppLayout from "./components/layout/AppLayout";

import AuthPage from "./pages/AuthPage";
import DashboardPage from "./pages/DashboardPage";
import ProjectsPage from "./pages/ProjectsPage";
import TasksPage from "./pages/TasksPage";
import ProfilePage from "./pages/ProfilePage";

import { ACCESS_TOKEN_KEY } from "./services/auth";
import { AUTH_EXPIRED_EVENT } from "./services/api";

function App() {
  const [token, setToken] = useState<string | null>(() =>
    sessionStorage.getItem(ACCESS_TOKEN_KEY),
  );

  useEffect(() => {
    function handleSessionExpired() {
      setToken(null);
    }

    window.addEventListener(
      AUTH_EXPIRED_EVENT,
      handleSessionExpired,
    );

    return () => {
      window.removeEventListener(
        AUTH_EXPIRED_EVENT,
        handleSessionExpired,
      );
    };
  }, []);

  function handleAuthenticated(accessToken: string) {
    sessionStorage.setItem(
      ACCESS_TOKEN_KEY,
      accessToken,
    );

    setToken(accessToken);
  }

  function handleLogout() {
    sessionStorage.removeItem(ACCESS_TOKEN_KEY);
    setToken(null);
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={
          token ? (
            <Navigate to="/" replace />
          ) : (
            <AuthPage
              mode="login"
              onAuthenticated={handleAuthenticated}
            />
          )
        }
      />

      <Route
        path="/register"
        element={
          token ? (
            <Navigate to="/" replace />
          ) : (
            <AuthPage
              mode="register"
              onAuthenticated={handleAuthenticated}
            />
          )
        }
      />

      <Route
        element={
          token ? (
            <AppLayout onLogout={handleLogout} />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      >
        <Route index element={<DashboardPage />} />

        <Route
          path="projects"
          element={<ProjectsPage />}
        />

        <Route
          path="tasks"
          element={<TasksPage />}
        />

        <Route
          path="profile"
          element={<ProfilePage />}
        />
      </Route>

      <Route
        path="*"
        element={
          <Navigate
            to={token ? "/" : "/login"}
            replace
          />
        }
      />
    </Routes>
  );
}

export default App;
