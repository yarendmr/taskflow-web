
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";

import App from "./App";
import { ACCESS_TOKEN_KEY } from "./services/auth";

// Bu testlerde gerçek sayfa içerikleri yerine
// basitleştirilmiş test bileşenleri kullanıyoruz.

vi.mock("./pages/AuthPage", () => ({
  default: ({ mode }: { mode: string }) => (
    <h1>
      {mode === "login" ? "Giriş ekranı" : "Kayıt ekranı"}
    </h1>
  ),
}));

vi.mock("./pages/DashboardPage", () => ({
  default: () => <h1>Dashboard test içeriği</h1>,
}));

vi.mock("./pages/ProjectsPage", () => ({
  default: () => <h1>Projeler test içeriği</h1>,
}));

vi.mock("./pages/TasksPage", () => ({
  default: () => <h1>Görevler test içeriği</h1>,
}));

vi.mock("./pages/ProfilePage", () => ({
  default: () => <h1>Profil test içeriği</h1>,
}));

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe("TaskFlow oturum ve sayfa yönlendirmeleri", () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it("giriş yapmamış kullanıcıyı giriş ekranına yönlendirir", async () => {
    renderAt("/projects");

    expect(
      await screen.findByText("Giriş ekranı"),
    ).toBeInTheDocument();

    expect(
      screen.queryByText("Projeler test içeriği"),
    ).not.toBeInTheDocument();
  });

  it("giriş yapmış kullanıcı projeler sayfasına erişebilir", () => {
    sessionStorage.setItem(
      ACCESS_TOKEN_KEY,
      "test-access-token",
    );

    renderAt("/projects");

    expect(
      screen.getByText("Projeler test içeriği"),
    ).toBeInTheDocument();
  });

  it("giriş yapmış kullanıcı tekrar giriş sayfasına yönlendirilmez", async () => {
    sessionStorage.setItem(
      ACCESS_TOKEN_KEY,
      "test-access-token",
    );

    renderAt("/login");

    expect(
      await screen.findByText("Dashboard test içeriği"),
    ).toBeInTheDocument();

    expect(
      screen.queryByText("Giriş ekranı"),
    ).not.toBeInTheDocument();
  });

  it("çıkış yapınca JWT temizlenir ve giriş ekranı açılır", async () => {
    sessionStorage.setItem(
      ACCESS_TOKEN_KEY,
      "test-access-token",
    );

    renderAt("/");

    expect(
      screen.getByText("Dashboard test içeriği"),
    ).toBeInTheDocument();

    // Masaüstü ve mobil için iki çıkış düğmesi var.
    const logoutButtons = screen.getAllByRole("button", {
      name: "Çıkış Yap",
    });

    fireEvent.click(logoutButtons[0]);

    expect(
      sessionStorage.getItem(ACCESS_TOKEN_KEY),
    ).toBeNull();

    expect(
      await screen.findByText("Giriş ekranı"),
    ).toBeInTheDocument();
  });
});
