
export type TaskPreview = {
  id: number;
  title: string;
  project: string;
  status: "todo" | "in_progress" | "done";
};

type TaskListProps = {
  tasks: TaskPreview[];
};

const statusLabels = {
  todo: "Yapılacak",
  in_progress: "Devam ediyor",
  done: "Tamamlandı",
};

function TaskList({ tasks }: TaskListProps) {
  return (
    <section className="panel" id="tasks">
      <div className="panel-heading">
        <div>
          <h2>Son Görevler</h2>
          <p>En son oluşturulan görevler</p>
        </div>
      </div>

      {tasks.length === 0 ? (
        <p className="dashboard-empty">
          Henüz bir görev bulunmuyor.
          Görev oluşturduğunda burada görünecek.
        </p>
      ) : (
        <div className="task-list">
          {tasks.map((task) => (
            <article
              className="task-item"
              key={`${task.project}-${task.id}`}
            >
              <span
                className="task-indicator"
                aria-hidden="true"
              />

              <div className="task-info">
                <h3>{task.title}</h3>
                <p>{task.project}</p>
              </div>

              <span className="task-status">
                {statusLabels[task.status]}
              </span>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default TaskList;
