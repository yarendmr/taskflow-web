
import {
  useEffect,
  useState,
  type FormEvent,
} from "react";

import { Link } from "react-router";

import type {
  ProjectRecord,
  TaskRecord,
  TaskStatus,
} from "../services/dashboard";

import { listProjects } from "../services/projects";

import {
  createTask,
  deleteTask,
  listAllTasks,
  updateTask,
} from "../services/tasks";

import "../styles/tasks.css";

type TaskPriority = TaskRecord["priority"];

type TaskForm = {
  projectId: number | null;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
};

type DeadlineFilter =
  | "all"
  | "overdue"
  | "due_soon"
  | "no_due_date";

type SortOption =
  | "newest"
  | "oldest"
  | "priority"
  | "due_date";

const initialForm: TaskForm = {
  projectId: null,
  title: "",
  description: "",
  status: "todo",
  priority: "medium",
  dueDate: "",
};

const statusLabels: Record<TaskStatus, string> = {
  todo: "Yapılacak",
  in_progress: "Devam ediyor",
  done: "Tamamlandı",
};

const priorityLabels: Record<TaskPriority, string> = {
  low: "Düşük",
  medium: "Orta",
  high: "Yüksek",
};

const priorityRank: Record<TaskPriority, number> = {
  low: 1,
  medium: 2,
  high: 3,
};

// API'den gelen UTC tarihini yerel tarih alanına çevirir.
function toLocalDateInput(value: string | null): string {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const localDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000,
  );

  return localDate.toISOString().slice(0, 16);
}

function formatDate(value: string | null): string {
  if (!value) return "Son tarih yok";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Geçersiz tarih";
  }

  return date.toLocaleString("tr-TR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function TasksPage() {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [tasks, setTasks] = useState<TaskRecord[]>([]);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] =
    useState<TaskRecord | null>(null);

  const [form, setForm] = useState<TaskForm>(initialForm);
  const [saving, setSaving] = useState(false);
  const [actingOnKey, setActingOnKey] =
    useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [projectFilter, setProjectFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");

  const [deadlineFilter, setDeadlineFilter] =
    useState<DeadlineFilter>("all");

  const [sortBy, setSortBy] =
    useState<SortOption>("newest");

  const [now] = useState(() => Date.now());

  const busy = saving || actingOnKey !== null;

  useEffect(() => {
    const controller = new AbortController();

    async function loadData() {
      const projectList = await listProjects(controller.signal);

      const taskList = await listAllTasks(
        projectList,
        controller.signal,
      );

      if (controller.signal.aborted) return;

      setProjects(projectList);
      setTasks(taskList);
      setLoadError("");
      setLoading(false);
    }

    void loadData().catch((error: unknown) => {
      if (controller.signal.aborted) return;

      setLoadError(
        error instanceof Error
          ? error.message
          : "Görevler yüklenirken hata oluştu.",
      );

      setLoading(false);
    });

    return () => {
      controller.abort();
    };
  }, [refreshKey]);

  const projectNames = new Map(
    projects.map((project) => [project.id, project.name]),
  );

  const visibleTasks = tasks
    .filter((task) => {
      const query = search.trim().toLocaleLowerCase("tr-TR");

      const projectName =
        projectNames.get(task.project_id) ?? "";

      const matchesSearch =
        task.title.toLocaleLowerCase("tr-TR").includes(query) ||
        (task.description ?? "")
          .toLocaleLowerCase("tr-TR")
          .includes(query) ||
        projectName.toLocaleLowerCase("tr-TR").includes(query);

      const matchesProject =
        projectFilter === "all" ||
        String(task.project_id) === projectFilter;

      const matchesStatus =
        statusFilter === "all" ||
        task.status === statusFilter;

      const matchesPriority =
        priorityFilter === "all" ||
        task.priority === priorityFilter;

      const dueTimestamp = task.due_date
        ? new Date(task.due_date).getTime()
        : null;

      let matchesDeadline = true;

      if (deadlineFilter === "no_due_date") {
        matchesDeadline = dueTimestamp === null;
      }

      if (deadlineFilter === "overdue") {
        matchesDeadline =
          dueTimestamp !== null &&
          dueTimestamp < now &&
          task.status !== "done";
      }

      if (deadlineFilter === "due_soon") {
        matchesDeadline =
          dueTimestamp !== null &&
          dueTimestamp >= now &&
          dueTimestamp <= now + 7 * 24 * 60 * 60 * 1000 &&
          task.status !== "done";
      }

      return (
        matchesSearch &&
        matchesProject &&
        matchesStatus &&
        matchesPriority &&
        matchesDeadline
      );
    })
    .sort((a, b) => {
      if (sortBy === "oldest") {
        return (
          new Date(a.created_at).getTime() -
          new Date(b.created_at).getTime()
        );
      }

      if (sortBy === "priority") {
        return (
          priorityRank[b.priority] -
          priorityRank[a.priority]
        );
      }

      if (sortBy === "due_date") {
        const dateA = a.due_date
          ? new Date(a.due_date).getTime()
          : Number.MAX_SAFE_INTEGER;

        const dateB = b.due_date
          ? new Date(b.due_date).getTime()
          : Number.MAX_SAFE_INTEGER;

        return dateA - dateB;
      }

      return (
        new Date(b.created_at).getTime() -
        new Date(a.created_at).getTime()
      );
    });

  const completedTasks = tasks.filter(
    (task) => task.status === "done",
  ).length;

  const inProgressTasks = tasks.filter(
    (task) => task.status === "in_progress",
  ).length;

  function openCreateForm() {
    if (busy || projects.length === 0) return;

    setEditingTask(null);

    setForm({
      ...initialForm,
      projectId: projects[0].id,
    });

    setActionError("");
    setFormOpen(true);
  }

  function openEditForm(task: TaskRecord) {
    if (busy) return;

    setEditingTask(task);

    setForm({
      projectId: task.project_id,
      title: task.title,
      description: task.description ?? "",
      status: task.status,
      priority: task.priority,
      dueDate: toLocalDateInput(task.due_date),
    });

    setActionError("");
    setFormOpen(true);
  }

  function closeForm() {
    if (busy) return;

    setFormOpen(false);
    setEditingTask(null);
    setForm({ ...initialForm });
    setActionError("");
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (busy) return;

    setActionError("");

    const title = form.title.trim();
    const description = form.description.trim();
    const projectId = form.projectId;

    if (!projectId || !projects.some((p) => p.id === projectId)) {
      setActionError("Geçerli bir proje seçmelisin.");
      return;
    }

    if (!title || title.length > 150) {
      setActionError(
        "Görev adı 1 ile 150 karakter arasında olmalı.",
      );
      return;
    }

    if (description.length > 2000) {
      setActionError("Açıklama en fazla 2000 karakter olabilir.");
      return;
    }

    let dueDate: string | null = null;

    if (form.dueDate) {
      const parsedDate = new Date(form.dueDate);

      if (Number.isNaN(parsedDate.getTime())) {
        setActionError("Geçerli bir son tarih seçmelisin.");
        return;
      }

      dueDate = parsedDate.toISOString();
    }

    setSaving(true);

    try {
      const input = {
        title,
        description: description || null,
        priority: form.priority,
        due_date: dueDate,
      };

      if (editingTask === null) {
        const created = await createTask(projectId, input);

        setTasks((current) => [created, ...current]);

        setSearch("");
        setProjectFilter("all");
        setStatusFilter("all");
        setPriorityFilter("all");
        setDeadlineFilter("all");
      } else {
        const updated = await updateTask(
          editingTask.project_id,
          editingTask.id,
          {
            ...input,
            status: form.status,
          },
        );

        setTasks((current) =>
          current.map((task) =>
            task.id === updated.id &&
            task.project_id === updated.project_id
              ? updated
              : task,
          ),
        );
      }

      setFormOpen(false);
      setEditingTask(null);
      setForm({ ...initialForm });
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Görev kaydedilemedi.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(task: TaskRecord) {
    if (busy) return;

    const confirmed = window.confirm(
      `"${task.title}" görevini kalıcı olarak silmek istiyor musun?`,
    );

    if (!confirmed) return;

    const key = `${task.project_id}-${task.id}`;

    setActionError("");
    setActingOnKey(key);

    try {
      await deleteTask(task.project_id, task.id);

      setTasks((current) =>
        current.filter(
          (item) =>
            !(
              item.id === task.id &&
              item.project_id === task.project_id
            ),
        ),
      );

      if (
        editingTask?.id === task.id &&
        editingTask.project_id === task.project_id
      ) {
        setEditingTask(null);
        setFormOpen(false);
      }
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Görev silinemedi.",
      );
    } finally {
      setActingOnKey(null);
    }
  }

  async function toggleCompleted(task: TaskRecord) {
    if (busy) return;

    const key = `${task.project_id}-${task.id}`;
    const nextStatus = task.status === "done" ? "todo" : "done";

    setActionError("");
    setActingOnKey(key);

    try {
      const updated = await updateTask(
        task.project_id,
        task.id,
        { status: nextStatus },
      );

      setTasks((current) =>
        current.map((item) =>
          item.id === updated.id &&
          item.project_id === updated.project_id
            ? updated
            : item,
        ),
      );
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Görev durumu değiştirilemedi.",
      );
    } finally {
      setActingOnKey(null);
    }
  }

  function refreshTasks() {
    if (busy || loading) return;

    setLoading(true);
    setLoadError("");
    setActionError("");
    setRefreshKey((current) => current + 1);
  }

  return (
    <main className="main-content tasks-page">
      <header className="page-header tasks-header">
        <div>
          <span className="eyebrow">TASKFLOW WORKSPACE</span>
          <h1>Görevlerim</h1>
          <p>
            Görevlerini planla, önceliklendir ve tamamla.
          </p>
        </div>

        <button
          type="button"
          className="task-btn task-btn-primary"
          onClick={openCreateForm}
          disabled={busy || loading || projects.length === 0}
        >
          + Yeni Görev
        </button>
      </header>

      <section
        className="task-summary-grid"
        aria-label="Görev istatistikleri"
      >
        <div className="task-summary-card">
          <span>Toplam Görev</span>
          <strong>{tasks.length}</strong>
        </div>

        <div className="task-summary-card">
          <span>Devam Eden</span>
          <strong>{inProgressTasks}</strong>
        </div>

        <div className="task-summary-card">
          <span>Tamamlanan</span>
          <strong>{completedTasks}</strong>
        </div>
      </section>

      {actionError && (
        <div className="task-error" role="alert">
          {actionError}
        </div>
      )}

      {formOpen && (
        <section className="task-form-panel">
          <div className="task-section-heading">
            <h2>
              {editingTask
                ? "Görevi Düzenle"
                : "Yeni Görev Oluştur"}
            </h2>

            <button
              type="button"
              className="task-btn task-btn-light"
              onClick={closeForm}
              disabled={busy}
            >
              Kapat
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="task-form-grid">
              <div className="task-field">
                <label htmlFor="task-project">
                  Proje
                </label>

                <select
                  id="task-project"
                  value={form.projectId ?? ""}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      projectId: Number(event.target.value),
                    }))
                  }
                  disabled={busy || editingTask !== null}
                  required
                >
                  <option value="" disabled>
                    Proje seç
                  </option>

                  {projects.map((project) => (
                    <option
                      key={project.id}
                      value={project.id}
                    >
                      {project.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="task-field">
                <label htmlFor="task-priority">
                  Öncelik
                </label>

                <select
                  id="task-priority"
                  value={form.priority}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      priority:
                        event.target.value as TaskPriority,
                    }))
                  }
                  disabled={busy}
                >
                  <option value="low">Düşük</option>
                  <option value="medium">Orta</option>
                  <option value="high">Yüksek</option>
                </select>
              </div>

              <div className="task-field task-field-wide">
                <label htmlFor="task-title">
                  Görev adı
                </label>

                <input
                  id="task-title"
                  type="text"
                  placeholder="Örn: Giriş ekranını tamamla"
                  maxLength={150}
                  value={form.title}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      title: event.target.value,
                    }))
                  }
                  disabled={busy}
                  required
                />
              </div>

              <div className="task-field task-field-wide">
                <label htmlFor="task-description">
                  Açıklama
                </label>

                <textarea
                  id="task-description"
                  rows={3}
                  maxLength={2000}
                  placeholder="Görev hakkında notlar..."
                  value={form.description}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      description: event.target.value,
                    }))
                  }
                  disabled={busy}
                />
              </div>

              <div className="task-field">
                <label htmlFor="task-due-date">
                  Son tarih ve saat
                </label>

                <input
                  id="task-due-date"
                  type="datetime-local"
                  value={form.dueDate}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      dueDate: event.target.value,
                    }))
                  }
                  disabled={busy}
                />
              </div>

              <div className="task-field">
                <label htmlFor="task-status">
                  Durum
                </label>

                <select
                  id="task-status"
                  value={form.status}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      status: event.target.value as TaskStatus,
                    }))
                  }
                  disabled={busy || editingTask === null}
                >
                  <option value="todo">Yapılacak</option>
                  <option value="in_progress">
                    Devam ediyor
                  </option>
                  <option value="done">Tamamlandı</option>
                </select>
              </div>
            </div>

            <p className="task-field-note">
              Yeni görevler "Yapılacak" durumunda başlar.
              Düzenleme sırasında durum değiştirilebilir.
            </p>

            <button
              type="submit"
              className="task-btn task-btn-primary"
              disabled={busy}
            >
              {saving
                ? "Kaydediliyor..."
                : editingTask
                  ? "Değişiklikleri Kaydet"
                  : "Görevi Oluştur"}
            </button>
          </form>
        </section>
      )}

      <section className="task-list-panel">
        <div className="task-section-heading">
          <div>
            <h2>Görev Listesi</h2>
            <p>
              {visibleTasks.length} görev görüntüleniyor
            </p>
          </div>

          <button
            type="button"
            className="task-btn task-btn-light"
            onClick={refreshTasks}
            disabled={loading || busy}
          >
            Yenile
          </button>
        </div>

        <div className="task-filter-grid">
          <input
            type="search"
            aria-label="Görev ara"
            placeholder="Görev veya proje ara..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <select
            aria-label="Proje filtresi"
            value={projectFilter}
            onChange={(event) =>
              setProjectFilter(event.target.value)
            }
          >
            <option value="all">Tüm Projeler</option>

            {projects.map((project) => (
              <option
                key={project.id}
                value={project.id}
              >
                {project.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Durum filtresi"
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value)
            }
          >
            <option value="all">Tüm Durumlar</option>
            <option value="todo">Yapılacak</option>
            <option value="in_progress">Devam ediyor</option>
            <option value="done">Tamamlandı</option>
          </select>

          <select
            aria-label="Öncelik filtresi"
            value={priorityFilter}
            onChange={(event) =>
              setPriorityFilter(event.target.value)
            }
          >
            <option value="all">Tüm Öncelikler</option>
            <option value="low">Düşük</option>
            <option value="medium">Orta</option>
            <option value="high">Yüksek</option>
          </select>

          <select
            aria-label="Son tarih filtresi"
            value={deadlineFilter}
            onChange={(event) =>
              setDeadlineFilter(
                event.target.value as DeadlineFilter,
              )
            }
          >
            <option value="all">Tüm Tarihler</option>
            <option value="overdue">Gecikenler</option>
            <option value="due_soon">
              Önümüzdeki 7 gün
            </option>
            <option value="no_due_date">
              Son tarihi olmayanlar
            </option>
          </select>

          <select
            aria-label="Sıralama seçeneği"
            value={sortBy}
            onChange={(event) =>
              setSortBy(event.target.value as SortOption)
            }
          >
            <option value="newest">En Yeni</option>
            <option value="oldest">En Eski</option>
            <option value="priority">
              Öncelik: Yüksekten
            </option>
            <option value="due_date">
              Son Tarih: Yakından
            </option>
          </select>
        </div>

        {loading ? (
          <div className="task-empty" role="status">
            Görevler yükleniyor...
          </div>
        ) : loadError ? (
          <div className="task-error" role="alert">
            <p>{loadError}</p>

            <button
              type="button"
              className="task-btn task-btn-light"
              onClick={refreshTasks}
            >
              Tekrar Dene
            </button>
          </div>
        ) : projects.length === 0 ? (
          <div className="task-empty">
            <h3>Önce bir proje oluşturmalısın.</h3>
            <p>
              Görevler bir projeye bağlı olarak oluşturulur.
            </p>
            <Link
              className="task-btn task-btn-primary"
              to="/projects"
            >
              Projelere Git
            </Link>
          </div>
        ) : tasks.length === 0 ? (
          <div className="task-empty">
            <h3>Henüz bir görevin yok.</h3>
            <p>
              İlk görevini oluşturmak için
              Yeni Görev düğmesini kullan.
            </p>
          </div>
        ) : visibleTasks.length === 0 ? (
          <div className="task-empty">
            Seçtiğin filtrelere uygun görev bulunamadı.
          </div>
        ) : (
          <div className="task-card-grid">
            {visibleTasks.map((task) => {
              const key = `${task.project_id}-${task.id}`;

              const isOverdue =
                task.due_date !== null &&
                task.status !== "done" &&
                new Date(task.due_date).getTime() < now;

              return (
                <article
                  className="task-manager-card"
                  key={key}
                >
                  <div className="task-card-top">
                    <span
                      className={`task-manager-status task-manager-status--${task.status}`}
                    >
                      {statusLabels[task.status]}
                    </span>

                    <span
                      className={`task-manager-priority task-manager-priority--${task.priority}`}
                    >
                      {priorityLabels[task.priority]}
                    </span>
                  </div>

                  <h3>{task.title}</h3>

                  <p className="task-project-name">
                    {projectNames.get(task.project_id) ??
                      "Bilinmeyen Proje"}
                  </p>

                  <p className="task-manager-description">
                    {task.description ||
                      "Bu görev için açıklama eklenmemiş."}
                  </p>

                  <p
                    className={`task-due-info ${
                      isOverdue ? "task-due-overdue" : ""
                    }`}
                  >
                    {isOverdue ? "Gecikti · " : ""}
                    {formatDate(task.due_date)}
                  </p>

                  <div className="task-card-actions">
                    <button
                      type="button"
                      className="task-btn task-btn-success"
                      onClick={() => toggleCompleted(task)}
                      disabled={busy}
                    >
                      {actingOnKey === key
                        ? "İşleniyor..."
                        : task.status === "done"
                          ? "Yeniden Aç"
                          : "Tamamla"}
                    </button>

                    <button
                      type="button"
                      className="task-btn task-btn-light"
                      onClick={() => openEditForm(task)}
                      disabled={busy}
                    >
                      Düzenle
                    </button>

                    <button
                      type="button"
                      className="task-btn task-btn-danger"
                      onClick={() => handleDelete(task)}
                      disabled={busy}
                    >
                      {actingOnKey === key
                        ? "İşleniyor..."
                        : "Sil"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}

export default TasksPage;
