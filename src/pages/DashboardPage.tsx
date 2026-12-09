
import { useEffect, useState } from "react";

import StatCard from "../components/ui/StatCard";

import ProjectList, {
  type ProjectPreview,
} from "../features/projects/ProjectList";

import TaskList, {
  type TaskPreview,
} from "../features/tasks/TaskList";

import {
  fetchDashboardData,
  type DashboardData,
} from "../services/dashboard";

import "../styles/dashboard.css";

function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(
    null,
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    fetchDashboardData(controller.signal)
      .then((result) => {
        if (controller.signal.aborted) {
          return;
        }

        setData(result);
        setError("");
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) {
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : "Veriler yüklenirken bir hata oluştu.",
        );

        setLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, [refreshKey]);

  function refreshDashboard() {
    setLoading(true);
    setError("");
    setRefreshKey((current) => current + 1);
  }

  const projects: ProjectPreview[] =
    data?.projects.map(({ project, stats }) => ({
      id: project.id,
      name: project.name,
      description: project.description,
      status: project.status,
      progress: stats.completion_rate,
      color:
        project.status === "completed"
          ? "blue"
          : project.status === "archived"
            ? "orange"
            : "violet",
    })) ?? [];

  const tasks: TaskPreview[] =
    data?.recentTasks.map((task) => ({
      id: task.id,
      title: task.title,
      project: task.projectName,
      status: task.status,
    })) ?? [];

  const displayName =
    data?.user.full_name?.trim() ||
    data?.user.email ||
    "Kullanıcı";

  return (
    <main className="main-content" id="overview">
      <header className="page-header">
        <div>
          <span className="eyebrow">
            TASKFLOW WORKSPACE
          </span>

          <h1>Genel Bakış</h1>

          <p>
            Projelerini ve görevlerini tek yerden yönet.
          </p>
        </div>

        <button
          type="button"
          className="dashboard-refresh"
          onClick={refreshDashboard}
          disabled={loading}
        >
          {loading ? "Yükleniyor..." : "Verileri Yenile"}
        </button>
      </header>

      {loading && (
        <div
          className="dashboard-message"
          role="status"
        >
          Kullanıcı, proje ve görev bilgileri yükleniyor...
        </div>
      )}

      {!loading && error && (
        <div
          className="dashboard-error"
          role="alert"
        >
          <strong>Veriler alınamadı.</strong>

          <p>{error}</p>

          <button
            type="button"
            className="dashboard-refresh"
            onClick={refreshDashboard}
          >
            Tekrar Dene
          </button>
        </div>
      )}

      {!loading && !error && data && (
        <>
          <section className="welcome-card">
            <div>
              <span className="eyebrow">
                HOŞ GELDİN
              </span>

              <h2>{displayName}</h2>

              <p>
                TaskFlow çalışma alanına hoş geldin.
                Projelerini ve görevlerini buradan
                takip edebilirsin.
              </p>
            </div>

            <div
              className="welcome-decoration"
              aria-hidden="true"
            >
              ✓
            </div>
          </section>

          <section
            className="stats-grid"
            aria-label="Gerçek istatistikler"
          >
            <StatCard
              title="Toplam Proje"
              value={data.projects.length}
              description="Veritabanından"
            />

            <StatCard
              title="Toplam Görev"
              value={data.totalTasks}
              description="Tüm projeler"
            />

            <StatCard
              title="Tamamlanan Görev"
              value={data.completedTasks}
              description="Durumu tamamlandı olanlar"
            />
          </section>

          <div className="dashboard-grid">
            <ProjectList projects={projects} />

            <TaskList tasks={tasks} />
          </div>

          <p className="demo-notice">
            Bu ekrandaki bilgiler TaskFlow API
            üzerinden alınmaktadır.
          </p>
        </>
      )}
    </main>
  );
}

export default DashboardPage;
