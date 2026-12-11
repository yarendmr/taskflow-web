
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import TaskList from "./TaskList";

describe("TaskList", () => {
  it("görev olmadığında boş durum mesajı gösterir", () => {
    render(<TaskList tasks={[]} />);

    expect(
      screen.getByText(/Henüz bir görev bulunmuyor/),
    ).toBeInTheDocument();
  });

  it("görev başlığını, projesini ve durumunu gösterir", () => {
    render(
      <TaskList
        tasks={[
          {
            id: 1,
            title: "Arayüzü tamamla",
            project: "TaskFlow Web",
            status: "in_progress",
          },
        ]}
      />,
    );

    expect(
      screen.getByText("Arayüzü tamamla"),
    ).toBeInTheDocument();

    expect(
      screen.getByText("TaskFlow Web"),
    ).toBeInTheDocument();

    expect(
      screen.getByText("Devam ediyor"),
    ).toBeInTheDocument();
  });
});
