
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import StatCard from "./StatCard";

describe("StatCard", () => {
  it("başlığı ve sayısal değeri gösterir", () => {
    render(
      <StatCard
        title="Toplam Proje"
        value={5}
        description="Gerçek veriler"
      />,
    );

    expect(
      screen.getByText("Toplam Proje"),
    ).toBeInTheDocument();

    expect(
      screen.getByText("5"),
    ).toBeInTheDocument();

    expect(
      screen.getByText("Gerçek veriler"),
    ).toBeInTheDocument();
  });

  it("sıfır değerini doğru gösterir", () => {
    render(
      <StatCard
        title="Tamamlanan Görev"
        value={0}
        description="Tüm projeler"
      />,
    );

    expect(
      screen.getByText("0"),
    ).toBeInTheDocument();
  });
});
