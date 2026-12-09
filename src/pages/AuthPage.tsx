
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";

import { loginUser, registerUser } from "../services/auth";
import "../styles/auth.css";

type AuthPageProps = {
  mode: "login" | "register";
  onAuthenticated: (token: string) => void;
};

function AuthPage({
  mode,
  onAuthenticated,
}: AuthPageProps) {
  const navigate = useNavigate();
  const isRegister = mode === "register";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();
    setError("");

    if (isRegister && password !== confirmPassword) {
      setError("Şifreler birbiriyle eşleşmiyor.");
      return;
    }

    setLoading(true);

    try {
      const normalizedEmail = email.trim().toLowerCase();

      if (isRegister) {
        await registerUser(normalizedEmail, password);
      }

      const token = await loginUser(normalizedEmail, password);

      onAuthenticated(token);
      navigate("/", { replace: true });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Beklenmeyen bir hata oluştu.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-hero">
        <div className="auth-brand">
          <span className="brand-mark">T</span>
          <span>TaskFlow</span>
        </div>

        <div className="auth-hero-content">
          <span className="auth-kicker">
            YOUR WORKSPACE, SIMPLIFIED
          </span>

          <h1>
            Daha düzenli çalış.
            <br />
            Daha fazlasını başar.
          </h1>

          <p>
            Projelerini planla, görevlerini takip et
            ve çalışmalarının kontrolünü tek bir
            yerden sağla.
          </p>

          <div className="auth-feature-list">
            <span>✓ Proje yönetimi</span>
            <span>✓ Görev takibi</span>
            <span>✓ İlerleme analizi</span>
          </div>
        </div>

        <p className="auth-hero-footer">
          TaskFlow — Planla. Yönet. Tamamla.
        </p>
      </section>

      <section className="auth-form-panel">
        <div className="auth-form-container">
          <span className="auth-section-label">
            TASKFLOW HESABI
          </span>

          <h2>
            {isRegister
              ? "Hesabını oluştur"
              : "Tekrar hoş geldin"}
          </h2>

          <p className="auth-description">
            {isRegister
              ? "TaskFlow'u kullanmaya başlamak için kayıt ol."
              : "Projelerine ve görevlerine devam etmek için giriş yap."}
          </p>

          <form onSubmit={handleSubmit}>
            <div className="auth-field">
              <label htmlFor="email">
                E-posta adresi
              </label>

              <input
                id="email"
                type="email"
                placeholder="ornek@email.com"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="password">
                Şifre
              </label>

              <input
                id="password"
                type="password"
                placeholder="Şifreni gir"
                autoComplete={
                  isRegister
                    ? "new-password"
                    : "current-password"
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={isRegister ? 8 : undefined}
                maxLength={128}
                disabled={loading}
                required
              />
            </div>

            {isRegister && (
              <div className="auth-field">
                <label htmlFor="confirmPassword">
                  Şifre tekrarı
                </label>

                <input
                  id="confirmPassword"
                  type="password"
                  placeholder="Şifreni tekrar gir"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) =>
                    setConfirmPassword(e.target.value)
                  }
                  minLength={8}
                  maxLength={128}
                  disabled={loading}
                  required
                />
              </div>
            )}

            {error && (
              <div className="auth-error" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading
                ? "İşlem yapılıyor..."
                : isRegister
                  ? "Hesap oluştur"
                  : "Giriş yap"}
            </button>
          </form>

          <p className="auth-switch">
            {isRegister
              ? "Zaten hesabın var mı?"
              : "Henüz hesabın yok mu?"}{" "}
            <Link to={isRegister ? "/login" : "/register"}>
              {isRegister ? "Giriş yap" : "Kayıt ol"}
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}

export default AuthPage;
