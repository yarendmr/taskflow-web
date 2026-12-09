
import {
  useEffect,
  useState,
  type FormEvent,
} from "react";

import type { UserProfile } from "../services/dashboard";
import {
  getProfile,
  updateProfile,
} from "../services/profile";

import "../styles/profile.css";

const roleLabels: Record<string, string> = {
  admin: "Yönetici",
  user: "Kullanıcı",
};

function ProfilePage() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [fullName, setFullName] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    getProfile(controller.signal)
      .then((profile) => {
        if (controller.signal.aborted) return;

        setUser(profile);
        setFullName(profile.full_name ?? "");
        setError("");
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Profil bilgileri alınamadı.",
        );

        setLoading(false);
      });

    return () => controller.abort();
  }, [refreshKey]);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!user || saving) return;

    setError("");
    setSuccess("");

    const normalizedName = fullName.trim();

    if (normalizedName.length > 120) {
      setError("Ad soyad en fazla 120 karakter olabilir.");
      return;
    }

    setSaving(true);

    try {
      const updated = await updateProfile(
        normalizedName || null,
      );

      setUser(updated);
      setFullName(updated.full_name ?? "");

      setSuccess("Profil bilgilerin başarıyla güncellendi.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Profil güncellenemedi.",
      );
    } finally {
      setSaving(false);
    }
  }

  function reloadProfile() {
    setLoading(true);
    setError("");
    setSuccess("");
    setRefreshKey((value) => value + 1);
  }

  const displayName =
    user?.full_name?.trim() ||
    user?.email ||
    "Kullanıcı";

  const initial = displayName.charAt(0).toLocaleUpperCase("tr-TR");

  return (
    <main className="main-content profile-page">
      <header className="page-header">
        <div>
          <span className="eyebrow">
            TASKFLOW WORKSPACE
          </span>

          <h1>Hesabım</h1>

          <p>
            Kişisel bilgilerini görüntüle ve yönet.
          </p>
        </div>
      </header>

      {loading ? (
        <section className="profile-panel" role="status">
          Profil bilgileri yükleniyor...
        </section>
      ) : !user ? (
        <section className="profile-panel">
          <div className="profile-error" role="alert">
            {error || "Profil bilgileri yüklenemedi."}
          </div>

          <button
            type="button"
            className="profile-button profile-button-primary"
            onClick={reloadProfile}
          >
            Tekrar Dene
          </button>
        </section>
      ) : (
        <>
          <section className="profile-banner">
            <div className="profile-avatar" aria-hidden="true">
              {initial}
            </div>

            <div className="profile-banner-info">
              <span className="profile-kicker">
                KULLANICI PROFİLİ
              </span>

              <h2>{displayName}</h2>

              <p>{user.email}</p>
            </div>

            <span className="profile-role">
              {roleLabels[user.role] ?? user.role}
            </span>
          </section>

          <div className="profile-grid">
            <section className="profile-panel">
              <div className="profile-panel-heading">
                <h2>Kişisel Bilgiler</h2>
                <p>
                  Hesabında görünen adını güncelleyebilirsin.
                </p>
              </div>

              {error && (
                <div className="profile-error" role="alert">
                  {error}
                </div>
              )}

              {success && (
                <div className="profile-success" role="status">
                  {success}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="profile-field">
                  <label htmlFor="profile-full-name">
                    Ad Soyad
                  </label>

                  <input
                    id="profile-full-name"
                    type="text"
                    value={fullName}
                    onChange={(event) => {
                      setFullName(event.target.value);
                      setSuccess("");
                    }}
                    maxLength={120}
                    autoComplete="name"
                    placeholder="Adınızı ve soyadınızı yazın"
                    disabled={saving}
                  />

                  <small>
                    En fazla 120 karakter. Boş bırakırsan
                    kayıtlı ad soyad bilgin temizlenir.
                  </small>
                </div>

                <div className="profile-field">
                  <label htmlFor="profile-email">
                    E-posta Adresi
                  </label>

                  <input
                    id="profile-email"
                    type="email"
                    value={user.email}
                    disabled
                  />

                  <small>
                    E-posta değiştirme özelliği henüz
                    desteklenmiyor.
                  </small>
                </div>

                <button
                  type="submit"
                  className="profile-button profile-button-primary"
                  disabled={saving}
                >
                  {saving
                    ? "Kaydediliyor..."
                    : "Değişiklikleri Kaydet"}
                </button>
              </form>
            </section>

            <section className="profile-panel">
              <div className="profile-panel-heading">
                <h2>Hesap Bilgileri</h2>
                <p>
                  TaskFlow hesabının mevcut durumu.
                </p>
              </div>

              <dl className="profile-details">
                <div>
                  <dt>Kullanıcı Numarası</dt>
                  <dd>#{user.id}</dd>
                </div>

                <div>
                  <dt>Hesap Rolü</dt>
                  <dd>
                    {roleLabels[user.role] ?? user.role}
                  </dd>
                </div>

                <div>
                  <dt>Hesap Durumu</dt>
                  <dd>
                    <span
                      className={
                        user.is_active
                          ? "profile-account-active"
                          : "profile-account-inactive"
                      }
                    >
                      {user.is_active
                        ? "Aktif"
                        : "Pasif"}
                    </span>
                  </dd>
                </div>

                <div>
                  <dt>Kayıt Tarihi</dt>
                  <dd>
                    {new Date(
                      user.created_at,
                    ).toLocaleDateString("tr-TR", {
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                    })}
                  </dd>
                </div>
              </dl>
            </section>
          </div>
        </>
      )}
    </main>
  );
}

export default ProfilePage;
