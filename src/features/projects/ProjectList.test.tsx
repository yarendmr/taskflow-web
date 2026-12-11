
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import ProjectList from "./ProjectList";

describe("ProjectList", () => {
  it("boş proje listesinde bilgilendirme gösterir", () => {
    render(<ProjectList projects={[]} />);

    expect(
      screen.getByText(/Henüz bir projen bulunmuyor/),
    ).toBeInTheDocument();
  });

  it("proje adını ve ilerleme oranını gösterir", () => {
    render(
      <ProjectList
        projects={[
          {
            id: 1,
            name: "Test Projesi",
            description: "Örnek açıklama",
            status: "active",
            progress: 50,
            color: "violet",
          },
        ]}
      />,
    );

    expect(
      screen.getByText("Test Projesi"),
    ).toBeInTheDocument();

    expect(
      screen.getByText("50%"),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("progressbar", {
        name: /Test Projesi görev tamamlama oranı/,
      }),
    ).toHaveAttribute("aria-valuenow", "50");
  });
});
