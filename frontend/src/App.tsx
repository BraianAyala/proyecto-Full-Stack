import { useEffect, useMemo, useState } from "react";

type Note = {
  id: number;
  title: string;
  content: string;
  archived?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

const API_BASE = "/api";

export default function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  // create form
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  // filter
  const [showArchived, setShowArchived] = useState(false);

  // edit state
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");

  const filteredNotes = useMemo(() => {
    return notes.filter((n) => Boolean(n.archived) === showArchived);
  }, [notes, showArchived]);

  async function fetchNotes() {
    setLoading(true);
    setErr(null);
    try {
      // Traemos ambas listas (activa y archivada) en 2 requests
      const [activeRes, archivedRes] = await Promise.all([
        fetch(`${API_BASE}/notes?archived=false`),
        fetch(`${API_BASE}/notes?archived=true`),
      ]);

      if (!activeRes.ok)
        throw new Error(
          `GET /notes?archived=false failed (${activeRes.status})`,
        );
      if (!archivedRes.ok)
        throw new Error(
          `GET /notes?archived=true failed (${archivedRes.status})`,
        );

      const active = (await activeRes.json()) as Note[];
      const archived = (await archivedRes.json()) as Note[];

      // Unificamos manteniendo el flag archived consistente
      const normalizedActive = active.map((n) => ({ ...n, archived: false }));
      const normalizedArchived = archived.map((n) => ({
        ...n,
        archived: true,
      }));

      setNotes([...normalizedActive, ...normalizedArchived]);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Unknown error";
      setErr(msg);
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
      const msg = e instanceof Error ? e.message : "Unknown error";
      setErr(msg);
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
      const msg = e instanceof Error ? e.message : "Unknown error";
      setErr(msg);
    }
  }

  function startEdit(n: Note) {
    setEditingId(n.id);
    setEditTitle(n.title ?? "");
    setEditContent(n.content ?? "");
  }

  function cancelEdit() {
    setEditingId(null);
    setEditTitle("");
    setEditContent("");
  }

  async function saveEdit(id: number) {
    setErr(null);
    const t = editTitle.trim();
    const c = editContent.trim();

    if (!t || !c) {
      setErr("Title y Content no pueden quedar vacíos.");
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/notes/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: t, content: c }),
      });
      if (!res.ok) throw new Error(`PATCH /notes/${id} failed (${res.status})`);

      cancelEdit();
      await fetchNotes();
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Unknown error";
      setErr(msg);
    }
  }

  async function archiveNote(id: number) {
    setErr(null);
    try {
      const res = await fetch(`${API_BASE}/notes/${id}/archive`, {
        method: "PATCH",
      });
      if (!res.ok)
        throw new Error(`PATCH /notes/${id}/archive failed (${res.status})`);
      await fetchNotes();
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Unknown error";
      setErr(msg);
    }
  }

  async function unarchiveNote(id: number) {
    setErr(null);
    try {
      const res = await fetch(`${API_BASE}/notes/${id}/unarchive`, {
        method: "PATCH",
      });
      if (!res.ok)
        throw new Error(`PATCH /notes/${id}/unarchive failed (${res.status})`);
      await fetchNotes();
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Unknown error";
      setErr(msg);
    }
  }

  useEffect(() => {
    fetchNotes();
  }, []);

  return (
    <div
      style={{
        maxWidth: 980,
        margin: "40px auto",
        padding: 16,
        fontFamily: "system-ui, Arial",
      }}
    >
      <h1 style={{ marginBottom: 8 }}>Notes</h1>
      <p style={{ marginTop: 0, opacity: 0.7 }}>
        Frontend (Vite) → <code>/api</code> → Backend (Nest)
      </p>

      {/* Create */}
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

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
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

          <button
            onClick={() => setShowArchived(false)}
            style={{
              padding: "10px 14px",
              borderRadius: 8,
              border: showArchived ? "1px solid #3335" : "2px solid #fff",
              cursor: "pointer",
              opacity: showArchived ? 0.8 : 1,
            }}
          >
            Ver activas
          </button>

          <button
            onClick={() => setShowArchived(true)}
            style={{
              padding: "10px 14px",
              borderRadius: 8,
              border: showArchived ? "2px solid #fff" : "1px solid #3335",
              cursor: "pointer",
              opacity: showArchived ? 1 : 0.8,
            }}
          >
            Ver archivadas
          </button>
        </div>

        {err && <div style={{ color: "crimson", fontWeight: 600 }}>{err}</div>}
      </div>

      {/* List */}
      <div style={{ marginTop: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <h2 style={{ margin: 0 }}>
            {showArchived ? "Notas archivadas" : "Notas activas"}
          </h2>
          {loading && <span style={{ opacity: 0.7 }}>Cargando…</span>}
        </div>

        <div style={{ display: "grid", gap: 12, marginTop: 12 }}>
          {filteredNotes.length === 0 && !loading ? (
            <div style={{ opacity: 0.7 }}>No hay notas.</div>
          ) : (
            filteredNotes.map((n) => {
              const isEditing = editingId === n.id;

              return (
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
                  {/* Header */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 10,
                      alignItems: "center",
                      flexWrap: "wrap",
                    }}
                  >
                    {!isEditing ? (
                      <strong>{n.title}</strong>
                    ) : (
                      <input
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        style={{
                          padding: 8,
                          borderRadius: 8,
                          border: "1px solid #3335",
                          minWidth: 260,
                        }}
                      />
                    )}

                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      {!isEditing ? (
                        <>
                          <button
                            onClick={() => startEdit(n)}
                            style={{
                              padding: "6px 10px",
                              borderRadius: 8,
                              border: "1px solid #3335",
                              cursor: "pointer",
                            }}
                          >
                            Editar
                          </button>

                          {!n.archived ? (
                            <button
                              onClick={() => archiveNote(n.id)}
                              style={{
                                padding: "6px 10px",
                                borderRadius: 8,
                                border: "1px solid #3335",
                                cursor: "pointer",
                              }}
                            >
                              Archivar
                            </button>
                          ) : (
                            <button
                              onClick={() => unarchiveNote(n.id)}
                              style={{
                                padding: "6px 10px",
                                borderRadius: 8,
                                border: "1px solid #3335",
                                cursor: "pointer",
                              }}
                            >
                              Desarchivar
                            </button>
                          )}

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
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => saveEdit(n.id)}
                            style={{
                              padding: "6px 10px",
                              borderRadius: 8,
                              border: "1px solid #3335",
                              cursor: "pointer",
                            }}
                          >
                            Guardar cambios
                          </button>
                          <button
                            onClick={cancelEdit}
                            style={{
                              padding: "6px 10px",
                              borderRadius: 8,
                              border: "1px solid #3335",
                              cursor: "pointer",
                            }}
                          >
                            Cancelar
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Content */}
                  {!isEditing ? (
                    <div style={{ whiteSpace: "pre-wrap" }}>{n.content}</div>
                  ) : (
                    <textarea
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      rows={4}
                      style={{
                        padding: 10,
                        borderRadius: 8,
                        border: "1px solid #3335",
                        resize: "vertical",
                      }}
                    />
                  )}

                  {/* Meta */}
                  <div style={{ opacity: 0.6, fontSize: 12 }}>
                    {n.createdAt ? `createdAt: ${n.createdAt}` : ""}
                    {n.updatedAt ? ` | updatedAt: ${n.updatedAt}` : ""}
                    {" | "}
                    {n.archived ? "archived: true" : "archived: false"}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
