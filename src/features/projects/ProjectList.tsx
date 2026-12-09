
export type ProjectPreview = {
  id: number;
  name: string;
  description: string | null;
  progress: number;
  status: "active" | "completed" | "archived";
  color: "violet" | "blue" | "orange";
};

type ProjectListProps = {
  projects: ProjectPreview[];
};

const statusLabels = {
  active: "Aktif",
  completed: "Tamamlandı",
  archived: "Arşivlendi",
};

function ProjectList({ projects }: ProjectListProps) {
  return (
    <section className="panel" id="projects">
      <div className="panel-heading">
        <div>
          <h2>Projelerim</h2>
          <p>Proje ilerleme durumları</p>
        </div>
      </div>

      {projects.length === 0 ? (
        <p className="dashboard-empty">
          Henüz bir projen bulunmuyor.
          Proje oluşturma özelliğini sonraki
          geliştirme adımında ekleyeceğiz.
        </p>
      ) : (
        <div className="project-list">
          {projects.map((project) => (
            <article
              className="project-item"
              key={project.id}
            >
              <div className="project-top">
                <div>
                  <h3>{project.name}</h3>

                  <p>
                    {project.description ||
                      "Açıklama eklenmemiş."}
                  </p>

                  <p>
                    Durum: {statusLabels[project.status]}
                  </p>
                </div>

                <strong>{project.progress}%</strong>
              </div>

              <div
                className="progress-track"
                role="progressbar"
                aria-label={`${project.name} görev tamamlama oranı`}
                aria-valuenow={project.progress}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className={`progress-fill ${project.color}`}
                  style={{
                    width: `${project.progress}%`,
                  }}
                />
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default ProjectList;
