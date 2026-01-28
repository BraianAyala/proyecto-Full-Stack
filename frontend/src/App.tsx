import { useEffect, useState } from "react";

type Note = {
  id: number;
  title: string;
  content: string;
  createdAt?: string;
  updatedAt?: string;
};

const API_BASE = "/api"; // Vite proxy -> backend

function getErrorMessage(e: unknown): string {
  if (e instanceof Error) return e.message;
  if (typeof e === "string") return e;
  return "Unknown error";
}

export default function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  async function fetchNotes() {
    setLoading(true);
    setErr(null);
    try {
      const res = await fetch(`${API_BASE}/notes`);
      if (!res.ok) throw new Error(`GET /notes failed (${res.status})`);
      const data = (await res.json()) as Note[];
      setNotes(data);
    } catch (e: unknown) {
      setErr(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }

  async function createNote() {
    setErr(null);

    const t = title.trim();
    const c = content.trim();
    if (!t || !c) {
      setErr("Completa title y content.");
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: t, content: c }),
      });
      if (!res.ok) throw new Error(`POST /notes failed (${res.status})`);

      setTitle("");
      setContent("");
      await fetchNotes();
    } catch (e: unknown) {
      setErr(getErrorMessage(e));
    }
  }

  async function deleteNote(id: number) {
    setErr(null);
    try {
      const res = await fetch(`${API_BASE}/notes/${id}`, { method: "DELETE" });
      if (!res.ok)
        throw new Error(`DELETE /notes/${id} failed (${res.status})`);
      setNotes((prev) => prev.filter((n) => n.id !== id));
    } catch (e: unknown) {
      setErr(getErrorMessage(e));
    }
  }

  useEffect(() => {
    fetchNotes();
  }, []);

  return (
    <div
      style={{
        maxWidth: 900,
        margin: "40px auto",
        padding: 16,
        fontFamily: "system-ui, Arial",
      }}
    >
      <h1 style={{ marginBottom: 8 }}>Notes</h1>
      <p style={{ marginTop: 0, opacity: 0.7 }}>
        Frontend (Vite) → <code>/api</code> → Backend (Nest)
      </p>

      <div
        style={{
          display: "grid",
          gap: 8,
          padding: 12,
          border: "1px solid #3333",
          borderRadius: 10,
        }}
      >
        <h2 style={{ margin: 0, fontSize: 18 }}>Crear nota</h2>

        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title"
          style={{ padding: 10, borderRadius: 8, border: "1px solid #3335" }}
        />

        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Content"
          rows={4}
          style={{
            padding: 10,
            borderRadius: 8,
            border: "1px solid #3335",
            resize: "vertical",
          }}
        />

        <div style={{ display: "flex", gap: 8 }}>
          <button
            onClick={createNote}
            style={{
              padding: "10px 14px",
              borderRadius: 8,
              border: "1px solid #3335",
              cursor: "pointer",
            }}
          >
            Guardar
          </button>
          <button
            onClick={fetchNotes}
            style={{
              padding: "10px 14px",
              borderRadius: 8,
              border: "1px solid #3335",
              cursor: "pointer",
            }}
          >
            Recargar
          </button>
        </div>

        {err && <div style={{ color: "crimson", fontWeight: 600 }}>{err}</div>}
      </div>

      <div style={{ marginTop: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <h2 style={{ margin: 0 }}>Notas</h2>
          {loading && <span style={{ opacity: 0.7 }}>Cargando…</span>}
        </div>

        <div style={{ display: "grid", gap: 12, marginTop: 12 }}>
          {notes.length === 0 && !loading ? (
            <div style={{ opacity: 0.7 }}>No hay notas aún.</div>
          ) : (
            notes.map((n) => (
              <div
                key={n.id}
                style={{
                  padding: 14,
                  border: "1px solid #3333",
                  borderRadius: 10,
                  display: "grid",
                  gap: 8,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 10,
                  }}
                >
                  <strong>{n.title}</strong>
                  <button
                    onClick={() => deleteNote(n.id)}
                    style={{
                      padding: "6px 10px",
                      borderRadius: 8,
                      border: "1px solid #3335",
                      cursor: "pointer",
                    }}
                  >
                    Eliminar
                  </button>
                </div>
                <div style={{ whiteSpace: "pre-wrap" }}>{n.content}</div>
                {n.createdAt && (
                  <div style={{ opacity: 0.6, fontSize: 12 }}>
                    createdAt: {n.createdAt}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
