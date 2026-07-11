"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import {
  AdminApiError,
  type ContactMessage,
  type Project,
  type ProjectInput,
  adminApi,
  uploadProjectImage,
  verifyAdminKey,
} from "@/lib/api";

const SESSION_KEY = "portfolio_admin_api_key";

const emptyForm: ProjectInput = {
  title: "",
  description: "",
  image: "",
  link: "",
  github: "",
  order: 0,
};

export default function AdminPage() {
  const [apiKey, setApiKey] = useState<string>("");
  const [keyInput, setKeyInput] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<"messages" | "projects">("messages");

  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  const [form, setForm] = useState<ProjectInput>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [savingProject, setSavingProject] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const handleAuthError = useCallback((err: unknown) => {
    if (err instanceof AdminApiError) {
      toast.error(err.message);
      if (err.message.includes("kalit")) {
        sessionStorage.removeItem(SESSION_KEY);
        setLoggedIn(false);
        setApiKey("");
      }
    } else {
      toast.error("Kutilmagan xatolik yuz berdi.");
    }
  }, []);

  const loadData = useCallback(
    async (key: string) => {
      setLoadingData(true);
      try {
        const [msgs, projs] = await Promise.all([
          adminApi.listMessages(key),
          adminApi.listProjects(key),
        ]);
        setMessages(msgs);
        setProjects(projs);
      } catch (err) {
        handleAuthError(err);
      } finally {
        setLoadingData(false);
      }
    },
    [handleAuthError]
  );

  // Restore session on mount
  useEffect(() => {
    const saved = sessionStorage.getItem(SESSION_KEY);
    if (!saved) {
      setCheckingSession(false);
      return;
    }
    verifyAdminKey(saved).then((ok) => {
      if (ok) {
        setApiKey(saved);
        setLoggedIn(true);
        loadData(saved);
      } else {
        sessionStorage.removeItem(SESSION_KEY);
      }
      setCheckingSession(false);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyInput.trim()) return;
    setLoggingIn(true);
    try {
      const ok = await verifyAdminKey(keyInput.trim());
      if (!ok) {
        toast.error("API kalit noto'g'ri.");
        return;
      }
      sessionStorage.setItem(SESSION_KEY, keyInput.trim());
      setApiKey(keyInput.trim());
      setLoggedIn(true);
      setKeyInput("");
      await loadData(keyInput.trim());
      toast.success("Xush kelibsiz!");
    } catch {
      toast.error("Backendga ulanib bo'lmadi. Server ishga tushirilganini tekshiring.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(SESSION_KEY);
    setApiKey("");
    setLoggedIn(false);
    setMessages([]);
    setProjects([]);
  };

  // ---- messages actions ----

  const markRead = async (id: number) => {
    try {
      const updated = await adminApi.markMessageRead(apiKey, id);
      setMessages((prev) => prev.map((m) => (m.id === id ? updated : m)));
    } catch (err) {
      handleAuthError(err);
    }
  };

  const deleteMessage = async (id: number) => {
    if (!confirm("Bu xabarni o'chirishni tasdiqlaysizmi?")) return;
    try {
      await adminApi.deleteMessage(apiKey, id);
      setMessages((prev) => prev.filter((m) => m.id !== id));
      toast.success("Xabar o'chirildi.");
    } catch (err) {
      handleAuthError(err);
    }
  };

  // ---- projects actions ----

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const path = await uploadProjectImage(apiKey, file);
      setForm((prev) => ({ ...prev, image: path }));
      toast.success("Rasm yuklandi.");
    } catch (err) {
      handleAuthError(err);
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const startEdit = (p: Project) => {
    setEditingId(p.id);
    setForm({
      title: p.title,
      description: p.description,
      image: p.image,
      link: p.link,
      github: p.github ?? "",
      order: p.order,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submitProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.description || !form.image || !form.link) {
      toast.error("Iltimos, majburiy maydonlarni to'ldiring.");
      return;
    }
    setSavingProject(true);
    try {
      if (editingId) {
        const updated = await adminApi.updateProject(apiKey, editingId, form);
        setProjects((prev) =>
          prev.map((p) => (p.id === editingId ? updated : p))
        );
        toast.success("Loyiha yangilandi.");
      } else {
        const created = await adminApi.createProject(apiKey, form);
        setProjects((prev) => [...prev, created]);
        toast.success("Loyiha qo'shildi.");
      }
      resetForm();
    } catch (err) {
      handleAuthError(err);
    } finally {
      setSavingProject(false);
    }
  };

  const deleteProject = async (id: number) => {
    if (!confirm("Bu loyihani o'chirishni tasdiqlaysizmi?")) return;
    try {
      await adminApi.deleteProject(apiKey, id);
      setProjects((prev) => prev.filter((p) => p.id !== id));
      toast.success("Loyiha o'chirildi.");
    } catch (err) {
      handleAuthError(err);
    }
  };

  // ---------------------------------------------------------------------

  if (checkingSession) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-gray-400">
        Yuklanmoqda...
      </div>
    );
  }

  if (!loggedIn) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-5">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-[400px] bg-[#0300147a] border border-[#7042f84b] rounded-lg p-8 flex flex-col gap-4"
        >
          <h1 className="text-2xl font-semibold text-white text-center">
            Admin panel
          </h1>
          <p className="text-gray-400 text-sm text-center">
            Backend&apos;dagi <code>ADMIN_API_KEY</code> qiymatini kiriting.
          </p>
          <input
            type="password"
            placeholder="API kalit"
            value={keyInput}
            onChange={(e) => setKeyInput(e.target.value)}
            autoFocus
            className="bg-[#0300147a] border border-[#7042f84b] rounded-md px-4 py-3 text-white placeholder:text-gray-500 outline-none focus:border-purple-500 transition"
          />
          <button
            type="submit"
            disabled={loggingIn}
            className="button-primary py-3 rounded-lg text-white disabled:opacity-50"
          >
            {loggingIn ? "Tekshirilmoqda..." : "Kirish"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1100px] mx-auto px-5 py-10 flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold text-white">Admin panel</h1>
        <button
          onClick={handleLogout}
          className="text-sm text-gray-400 hover:text-white border border-[#7042f84b] rounded-md px-4 py-2 transition"
        >
          Chiqish
        </button>
      </div>

      <div className="flex gap-2 border-b border-[#7042f84b]">
        <button
          onClick={() => setTab("messages")}
          className={`px-4 py-2 text-sm font-medium transition ${
            tab === "messages"
              ? "text-white border-b-2 border-purple-500"
              : "text-gray-400 hover:text-white"
          }`}
        >
          Xabarlar ({messages.length})
        </button>
        <button
          onClick={() => setTab("projects")}
          className={`px-4 py-2 text-sm font-medium transition ${
            tab === "projects"
              ? "text-white border-b-2 border-purple-500"
              : "text-gray-400 hover:text-white"
          }`}
        >
          Loyihalar ({projects.length})
        </button>
      </div>

      {loadingData && <p className="text-gray-400">Yuklanmoqda...</p>}

      {tab === "messages" && !loadingData && (
        <div className="flex flex-col gap-4">
          {messages.length === 0 && (
            <p className="text-gray-400">Hozircha xabarlar yo&apos;q.</p>
          )}
          {messages.map((m) => (
            <div
              key={m.id}
              className={`border rounded-lg p-4 flex flex-col gap-2 ${
                m.is_read
                  ? "border-[#7042f84b] bg-[#0300147a]"
                  : "border-purple-500 bg-[#1a0d3a]"
              }`}
            >
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <span className="text-white font-semibold">{m.name}</span>
                  <span className="text-gray-400 text-sm ml-2">{m.email}</span>
                </div>
                <span className="text-xs text-gray-500">
                  {new Date(m.created_at).toLocaleString("uz-UZ")}
                </span>
              </div>
              <p className="text-gray-300 whitespace-pre-wrap">{m.message}</p>
              <div className="flex gap-3 mt-1">
                {!m.is_read && (
                  <button
                    onClick={() => markRead(m.id)}
                    className="text-xs text-purple-300 hover:text-purple-400 transition"
                  >
                    O&apos;qildi deb belgilash
                  </button>
                )}
                <button
                  onClick={() => deleteMessage(m.id)}
                  className="text-xs text-red-400 hover:text-red-300 transition"
                >
                  O&apos;chirish
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "projects" && !loadingData && (
        <div className="flex flex-col gap-8">
          <form
            onSubmit={submitProject}
            className="bg-[#0300147a] border border-[#7042f84b] rounded-lg p-6 flex flex-col gap-4"
          >
            <h2 className="text-white font-semibold text-lg">
              {editingId ? "Loyihani tahrirlash" : "Yangi loyiha qo'shish"}
            </h2>
            <input
              placeholder="Sarlavha"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="bg-[#0300147a] border border-[#7042f84b] rounded-md px-4 py-3 text-white placeholder:text-gray-500 outline-none focus:border-purple-500 transition"
            />
            <textarea
              placeholder="Tavsif"
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              className="bg-[#0300147a] border border-[#7042f84b] rounded-md px-4 py-3 text-white placeholder:text-gray-500 outline-none focus:border-purple-500 transition resize-none"
            />
            <div className="flex flex-col gap-2">
              <label className="text-sm text-gray-400">
                Loyiha skrinshoti
              </label>
              <div className="flex items-center gap-4 flex-wrap">
                <label className="cursor-pointer text-sm text-purple-300 hover:text-purple-400 border border-[#7042f84b] rounded-md px-4 py-2 transition">
                  {uploadingImage ? "Yuklanmoqda..." : "Rasm tanlash"}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onChange={handleImageUpload}
                    disabled={uploadingImage}
                    className="hidden"
                  />
                </label>
                {form.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={form.image}
                    alt="Oldindan ko'rish"
                    className="h-16 rounded border border-[#7042f84b] object-cover"
                  />
                )}
              </div>
              <input
                placeholder="Yoki rasm yo'lini qo'lda kiriting: /projects/nomi.png"
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                className="bg-[#0300147a] border border-[#7042f84b] rounded-md px-4 py-3 text-white placeholder:text-gray-500 outline-none focus:border-purple-500 transition"
              />
            </div>
            <input
              placeholder="Demo/sayt havolasi"
              value={form.link}
              onChange={(e) => setForm({ ...form, link: e.target.value })}
              className="bg-[#0300147a] border border-[#7042f84b] rounded-md px-4 py-3 text-white placeholder:text-gray-500 outline-none focus:border-purple-500 transition"
            />
            <input
              placeholder="GitHub havolasi (ixtiyoriy)"
              value={form.github}
              onChange={(e) => setForm({ ...form, github: e.target.value })}
              className="bg-[#0300147a] border border-[#7042f84b] rounded-md px-4 py-3 text-white placeholder:text-gray-500 outline-none focus:border-purple-500 transition"
            />
            <input
              type="number"
              placeholder="Tartib raqami (kichigi birinchi ko'rinadi)"
              value={form.order}
              onChange={(e) =>
                setForm({ ...form, order: Number(e.target.value) })
              }
              className="bg-[#0300147a] border border-[#7042f84b] rounded-md px-4 py-3 text-white placeholder:text-gray-500 outline-none focus:border-purple-500 transition"
            />
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={savingProject || uploadingImage}
                className="button-primary py-3 px-6 rounded-lg text-white disabled:opacity-50"
              >
                {savingProject
                  ? "Saqlanmoqda..."
                  : editingId
                    ? "Yangilash"
                    : "Qo'shish"}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="py-3 px-6 rounded-lg text-gray-300 border border-[#7042f84b] hover:text-white transition"
                >
                  Bekor qilish
                </button>
              )}
            </div>
          </form>

          <div className="flex flex-col gap-4">
            {projects.length === 0 && (
              <p className="text-gray-400">Hozircha loyihalar yo&apos;q.</p>
            )}
            {projects.map((p) => (
              <div
                key={p.id}
                className="border border-[#7042f84b] bg-[#0300147a] rounded-lg p-4 flex items-center justify-between gap-4 flex-wrap"
              >
                <div>
                  <h3 className="text-white font-semibold">{p.title}</h3>
                  <p className="text-gray-400 text-sm max-w-[500px] line-clamp-2">
                    {p.description}
                  </p>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => startEdit(p)}
                    className="text-sm text-purple-300 hover:text-purple-400 transition"
                  >
                    Tahrirlash
                  </button>
                  <button
                    onClick={() => deleteProject(p.id)}
                    className="text-sm text-red-400 hover:text-red-300 transition"
                  >
                    O&apos;chirish
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
