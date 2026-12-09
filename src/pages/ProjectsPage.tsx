
import { useEffect, useState, type FormEvent } from "react";

import type {
  ProjectRecord,
  ProjectStatus,
} from "../services/dashboard";

import {
  createProject,
  deleteProject,
  listProjects,
  updateProject,
} from "../services/projects";

import "../styles/projects.css";

type ProjectForm = {
  name: string;
  description: string;
  status: ProjectStatus;
};

const emptyForm: ProjectForm = {
  name: "",
  description: "",
  status: "active",
};

const statusLabels: Record<ProjectStatus, string> = {
  active: "Aktif",
  completed: "Tamamlandı",
  archived: "Arşivlendi",
};

function ProjectsPage() {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<ProjectForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [actionError, setActionError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [refreshKey, setRefreshKey] = useState(0);

  const busy = saving || deletingId !== null;

  useEffect(() => {
    const controller = new AbortController();

    listProjects(controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;

        setProjects(result);
        setLoadError("");
        setLoading(false);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;

        setLoadError(
          error instanceof Error
            ? error.message
            : "Projeler yüklenemedi.",
        );

        setLoading(false);
      });

    return () => controller.abort();
  }, [refreshKey]);

  const visibleProjects = projects
    .filter((project) => {
      const query = search.trim().toLocaleLowerCase("tr");

      const matchesSearch =
        project.name.toLocaleLowerCase("tr").includes(query) ||
        (project.description ?? "")
          .toLocaleLowerCase("tr")
          .includes(query);

      const matchesStatus =
        statusFilter === "all" ||
        project.status === statusFilter;

      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => b.id - a.id);

  function openCreateForm() {
    setEditingId(null);
    setForm({ ...emptyForm });
    setActionError("");
    setFormOpen(true);
  }

  function openEditForm(project: ProjectRecord) {
    setEditingId(project.id);

    setForm({
      name: project.name,
      description: project.description ?? "",
      status: project.status,
    });

    setActionError("");
    setFormOpen(true);
  }

  function closeForm() {
    if (busy) return;

    setFormOpen(false);
    setEditingId(null);
    setForm({ ...emptyForm });
    setActionError("");
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (busy) return;

    setActionError("");

    const name = form.name.trim();
    const description = form.description.trim();

    if (!name) {
      setActionError("Proje adı boş olamaz.");
      return;
    }

    if (name.length > 150 || description.length > 2000) {
      setActionError("Girilen metin izin verilen uzunluğu aşıyor.");
      return;
    }

    setSaving(true);

    try {
      const input = {
        name,
        description: description || null,
      };

      if (editingId === null) {
        const created = await createProject(input);

        setProjects((current) => [
          ...current,
          created,
        ]);
      } else {
        const updated = await updateProject(editingId, {
          ...input,
          status: form.status,
        });

        setProjects((current) =>
          current.map((project) =>
            project.id === updated.id ? updated : project,
          ),
        );
      }

      setFormOpen(false);
      setEditingId(null);
      setForm({ ...emptyForm });
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Proje kaydedilemedi.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(project: ProjectRecord) {
    if (busy) return;

    const confirmed = window.confirm(
      `"${project.name}" projesini silmek istediğine emin misin?\n\n` +
      "Bu projeye bağlı bütün görevler de kalıcı olarak silinecektir.",
    );

    if (!confirmed) return;

    setActionError("");
    setDeletingId(project.id);

    try {
      await deleteProject(project.id);

      setProjects((current) =>
        current.filter((item) => item.id !== project.id),
      );

      if (editingId === project.id) {
        setEditingId(null);
        setFormOpen(false);
      }
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Proje silinemedi.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  function refreshProjects() {
    setLoading(true);
    setLoadError("");
    setActionError("");
    setRefreshKey((current) => current + 1);
  }

  return (
    <main className="main-content projects-page">
      <header className="page-header projects-header">
        <div>
          <span className="eyebrow">
            TASKFLOW WORKSPACE
          </span>

          <h1>Projelerim</h1>

          <p>
            Projelerini oluştur, düzenle ve yönet.
          </p>
        </div>

        <button
          type="button"
          className="project-btn project-btn-primary"
          onClick={openCreateForm}
          disabled={busy}
        >
          + Yeni Proje
        </button>
      </header>

      <section className="project-overview">
        <div className="project-overview-card">
          <span>Toplam Proje</span>
          <strong>{projects.length}</strong>
        </div>

        <div className="project-overview-card">
          <span>Aktif Proje</span>
          <strong>
            {
              projects.filter(
                (project) => project.status === "active",
              ).length
            }
          </strong>
        </div>

        <div className="project-overview-card">
          <span>Tamamlanan</span>
          <strong>
            {
              projects.filter(
                (project) => project.status === "completed",
              ).length
            }
          </strong>
        </div>
      </section>

      {actionError && (
        <div className="project-error" role="alert">
          {actionError}
        </div>
      )}

      {formOpen && (
        <section className="project-form-panel">
          <div className="project-section-heading">
            <h2>
              {editingId === null
                ? "Yeni Proje Oluştur"
                : "Projeyi Düzenle"}
            </h2>

            <button
              type="button"
              className="project-btn project-btn-light"
              onClick={closeForm}
              disabled={busy}
            >
              Kapat
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="project-field">
              <label htmlFor="project-name">
                Proje adı
              </label>

              <input
                id="project-name"
                type="text"
                placeholder="Örn: Web sitesi geliştirme"
                value={form.name}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    name: event.target.value,
                  }))
                }
                maxLength={150}
                disabled={busy}
                required
              />
            </div>

            <div className="project-field">
              <label htmlFor="project-description">
                Açıklama
              </label>

              <textarea
                id="project-description"
                placeholder="Projenin hedeflerini yaz..."
                rows={4}
                value={form.description}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    description: event.target.value,
                  }))
                }
                maxLength={2000}
                disabled={busy}
              />
            </div>

            {editingId !== null && (
              <div className="project-field">
                <label htmlFor="project-status">
                  Proje durumu
                </label>

                <select
                  id="project-status"
                  value={form.status}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      status: event.target.value as ProjectStatus,
                    }))
                  }
                  disabled={busy}
                >
                  <option value="active">Aktif</option>
                  <option value="completed">Tamamlandı</option>
                  <option value="archived">Arşivlendi</option>
                </select>
              </div>
            )}

            <button
              type="submit"
              className="project-btn project-btn-primary"
              disabled={busy}
            >
              {saving
                ? "Kaydediliyor..."
                : editingId === null
                  ? "Projeyi Oluştur"
                  : "Değişiklikleri Kaydet"}
            </button>
          </form>
        </section>
      )}

      <section className="project-list-panel">
        <div className="project-section-heading">
          <div>
            <h2>Proje Listesi</h2>
            <p>
              {visibleProjects.length} proje görüntüleniyor
            </p>
          </div>

          <button
            type="button"
            className="project-btn project-btn-light"
            onClick={refreshProjects}
            disabled={loading || busy}
          >
            Yenile
          </button>
        </div>

        <div className="project-filters">
          <input
            type="search"
            aria-label="Proje ara"
            placeholder="Proje adı veya açıklama ara..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />

          <select
            aria-label="Proje durumuna göre filtrele"
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value)
            }
          >
            <option value="all">Tüm Durumlar</option>
            <option value="active">Aktif</option>
            <option value="completed">Tamamlandı</option>
            <option value="archived">Arşivlendi</option>
          </select>
        </div>

        {loading ? (
          <p className="project-empty" role="status">
            Projeler yükleniyor...
          </p>
        ) : loadError ? (
          <div className="project-error" role="alert">
            <p>{loadError}</p>

            <button
              type="button"
              className="project-btn project-btn-light"
              onClick={refreshProjects}
            >
              Tekrar Dene
            </button>
          </div>
        ) : projects.length === 0 ? (
          <div className="project-empty">
            <h3>Henüz bir projen yok.</h3>

            <p>
              İlk projeni oluşturmak için
              Yeni Proje düğmesini kullan.
            </p>
          </div>
        ) : visibleProjects.length === 0 ? (
          <div className="project-empty">
            Aramana uygun proje bulunamadı.
          </div>
        ) : (
          <div className="project-card-grid">
            {visibleProjects.map((project) => (
              <article
                className="project-management-card"
                key={project.id}
              >
                <div className="project-card-top">
                  <span
                    className={
                      `project-status project-status--${project.status}`
                    }
                  >
                    {statusLabels[project.status]}
                  </span>

                  <span className="project-card-id">
                    #{project.id}
                  </span>
                </div>

                <h3>{project.name}</h3>

                <p className="project-card-description">
                  {project.description ||
                    "Bu proje için açıklama eklenmemiş."}
                </p>

                <div className="project-card-footer">
                  <small>
                    Oluşturulma:{" "}
                    {new Date(
                      project.created_at,
                    ).toLocaleDateString("tr-TR")}
                  </small>

                  <div className="project-card-actions">
                    <button
                      type="button"
                      className="project-btn project-btn-light"
                      onClick={() => openEditForm(project)}
                      disabled={busy}
                    >
                      Düzenle
                    </button>

                    <button
                      type="button"
                      className="project-btn project-btn-danger"
                      onClick={() => handleDelete(project)}
                      disabled={busy}
                    >
                      {deletingId === project.id
                        ? "Siliniyor..."
                        : "Sil"}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default ProjectsPage;
