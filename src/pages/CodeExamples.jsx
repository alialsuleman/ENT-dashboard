// CodeExamples.jsx
import { useEffect, useState, useCallback } from "react";
import { getCodeExamples, createCodeExample, deleteCodeExample } from "../api/api";
import "./CodeExamples.css";

/* ── Language config ── */
const LANGUAGES = [
  { value: "",         label: "All",    color: "#7aaaf9" },
  { value: "java",     label: "Java",   color: "#f89820" },
  { value: "python",   label: "Python", color: "#4ade80" },
  { value: "cpp",      label: "C++",    color: "#c084fc" },
  { value: "c",        label: "C",      color: "#60a5fa" },
  { value: "javascript", label: "JS",  color: "#fde047" },
];

const LANG_COLOR = Object.fromEntries(LANGUAGES.map(l => [l.value, l.color]));

/* ── Icons ── */
const IconCopy    = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>;
const IconTrash   = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>;
const IconPlus    = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"   strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>;
const IconSearch  = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>;
const IconClose   = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"   strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
const IconCheck   = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>;

/* ── Empty form state ── */
const EMPTY_FORM = { language: "Java", title: "", description: "", code: "" };

export default function CodeExamples() {
  const [examples, setExamples]     = useState([]);
  const [loading, setLoading]       = useState(false);
  const [filterLang, setFilterLang] = useState("");
  const [search, setSearch]         = useState("");
  const [showForm, setShowForm]     = useState(false);
  const [form, setForm]             = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [toDelete, setToDelete]     = useState(null);
  const [copiedId, setCopiedId]     = useState(null);
  const [notif, setNotif]           = useState(null);
  const [expandedId, setExpandedId] = useState(null);

  /* ── Fetch ── */
  const fetchExamples = useCallback(async (lang = filterLang) => {
    setLoading(true);
    try {
      const res = await getCodeExamples(lang);
      setExamples(res.data.data || []);
    } catch (err) {
      showNotif("Failed to load code examples", "error");
    } finally {
      setLoading(false);
    }
  }, [filterLang]);

  useEffect(() => { fetchExamples(filterLang); }, [filterLang]);

  /* ── Notification ── */
  const showNotif = (message, type = "success") => {
    setNotif({ message, type });
    setTimeout(() => setNotif(null), 3000);
  };

  /* ── Copy code ── */
  const handleCopy = (id, code) => {
    navigator.clipboard.writeText(code).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    });
  };

  /* ── Create ── */
  const handleCreate = async () => {
    if (!form.title.trim() || !form.language.trim() || !form.code.trim()) {
      showNotif("Title, Language and Code are required", "error"); return;
    }
    setSubmitting(true);
    try {
      await createCodeExample(form);
      showNotif("Code example created successfully!", "success");
      setForm(EMPTY_FORM);
      setShowForm(false);
      fetchExamples(filterLang);
    } catch {
      showNotif("Failed to create code example", "error");
    } finally {
      setSubmitting(false);
    }
  };

  /* ── Delete ── */
  const handleDelete = async () => {
    if (!toDelete) return;
    try {
      await deleteCodeExample(toDelete);
      setExamples(prev => prev.filter(e => e.id !== toDelete));
      showNotif("Code example deleted", "success");
      setToDelete(null);
    } catch {
      showNotif("Failed to delete", "error");
    }
  };

  /* ── Filtered list ── */
  const filtered = examples.filter(e => {
    const q = search.toLowerCase();
    return (
      e.title?.toLowerCase().includes(q) ||
      e.description?.toLowerCase().includes(q) ||
      e.language?.toLowerCase().includes(q)
    );
  });

  /* ── Lang colour helper ── */
  const langColor = (lang = "") =>
    LANG_COLOR[lang.toLowerCase()] || "#7aaaf9";

  return (
    <div className="ce-page">

      {/* ── Notification ── */}
      {notif && (
        <div className={`ce-notif ${notif.type}`}>
          {notif.type === "success" ? <IconCheck /> : "⚠"} {notif.message}
        </div>
      )}

      {/* ── Header ── */}
      <div className="ce-header">
        <div className="ce-header-left">
          <h1 className="ce-title">Code Examples</h1>
          <span className="ce-count">{filtered.length} examples</span>
        </div>
        <button className="ce-add-btn" onClick={() => setShowForm(true)}>
          <IconPlus /> Add Example
        </button>
      </div>

      {/* ── Filters bar ── */}
      <div className="ce-filters">
        {/* Lang tabs */}
        <div className="ce-lang-tabs">
          {LANGUAGES.map(l => (
            <button
              key={l.value}
              className={`ce-lang-tab ${filterLang === l.value ? "active" : ""}`}
              style={{ "--tab-color": l.color }}
              onClick={() => setFilterLang(l.value)}
            >
              {l.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="ce-search">
          <span className="ce-search-icon"><IconSearch /></span>
          <input
            type="text"
            placeholder="Search by title or description…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* ── Content ── */}
      {loading ? (
        <div className="ce-loading">
          <div className="ce-spinner"/>
          <p>Loading examples…</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="ce-empty">
          <span className="ce-empty-icon">{"</>"}</span>
          <p>No code examples found</p>
        </div>
      ) : (
        <div className="ce-grid">
          {filtered.map(ex => {
            const isExpanded = expandedId === ex.id;
            const color      = langColor(ex.language);
            return (
              <div className="ce-card" key={ex.id} style={{ "--lang-color": color }}>

                {/* Card header */}
                <div className="ce-card-head">
                  <span className="ce-lang-badge" style={{ color, borderColor: `${color}33`, background: `${color}14` }}>
                    {ex.language}
                  </span>
                  <h3 className="ce-card-title">{ex.title}</h3>
                  {ex.description && <p className="ce-card-desc">{ex.description}</p>}
                </div>

                {/* Code block */}
                <div className={`ce-code-wrap ${isExpanded ? "expanded" : ""}`}>
                  <pre className="ce-code"><code>{ex.code}</code></pre>
                  {!isExpanded && <div className="ce-code-fade"/>}
                </div>

                {/* Card actions */}
                <div className="ce-card-actions">
                  <button
                    className="ce-expand-btn"
                    onClick={() => setExpandedId(isExpanded ? null : ex.id)}
                  >
                    {isExpanded ? "▲ Collapse" : "▼ Expand"}
                  </button>

                  <div className="ce-icon-btns">
                    <button
                      className={`ce-icon-btn copy ${copiedId === ex.id ? "copied" : ""}`}
                      onClick={() => handleCopy(ex.id, ex.code)}
                      title="Copy code"
                    >
                      {copiedId === ex.id ? <IconCheck /> : <IconCopy />}
                    </button>

                    <button
                      className="ce-icon-btn delete"
                      onClick={() => setToDelete(ex.id)}
                      title="Delete"
                    >
                      <IconTrash />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ══════════════════════════════════
          ADD FORM MODAL
      ══════════════════════════════════ */}
      {showForm && (
        <div className="ce-modal-overlay" onClick={() => setShowForm(false)}>
          <div className="ce-modal" onClick={e => e.stopPropagation()}>
            <div className="ce-modal-head">
              <h2>Add Code Example</h2>
              <button className="ce-modal-close" onClick={() => setShowForm(false)}>
                <IconClose />
              </button>
            </div>

            <div className="ce-form">
              {/* Row: language + title */}
              <div className="ce-form-row">
                <div className="ce-field">
                  <label>Language <span>*</span></label>
                  <select value={form.language} onChange={e => setForm(f => ({ ...f, language: e.target.value }))}>
                    <option value="Java">Java</option>
                    <option value="Python">Python</option>
                    <option value="C++">C++</option>
                    <option value="C">C</option>
                    <option value="JavaScript">JavaScript</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="ce-field" style={{ flex: 2 }}>
                  <label>Title <span>*</span></label>
                  <input
                    type="text"
                    placeholder="e.g. Binary Search Algorithm"
                    value={form.title}
                    onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  />
                </div>
              </div>

              {/* Description */}
              <div className="ce-field">
                <label>Description</label>
                <input
                  type="text"
                  placeholder="Brief description of what this code does…"
                  value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                />
              </div>

              {/* Code */}
              <div className="ce-field">
                <label>Code <span>*</span></label>
                <textarea
                  placeholder="Paste your code here…"
                  value={form.code}
                  onChange={e => setForm(f => ({ ...f, code: e.target.value }))}
                  rows={12}
                  spellCheck={false}
                />
              </div>

              {/* Actions */}
              <div className="ce-form-actions">
                <button className="ce-cancel-btn" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
                <button className="ce-submit-btn" onClick={handleCreate} disabled={submitting}>
                  {submitting ? "Creating…" : <><IconPlus /> Create Example</>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════
          DELETE CONFIRM MODAL
      ══════════════════════════════════ */}
      {toDelete && (
        <div className="ce-modal-overlay" onClick={() => setToDelete(null)}>
          <div className="ce-modal ce-confirm" onClick={e => e.stopPropagation()}>
            <div className="ce-confirm-icon"><IconTrash /></div>
            <h3>Delete this example?</h3>
            <p>This action cannot be undone.</p>
            <div className="ce-form-actions">
              <button className="ce-cancel-btn"  onClick={() => setToDelete(null)}>Cancel</button>
              <button className="ce-delete-btn"  onClick={handleDelete}>Yes, Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
