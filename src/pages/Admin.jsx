// REQUIREMENT: Part A — useState stores the admin form, list, search and feedback.
// REQUIREMENT: Part A — useEffect loads admin content from the Express API.
// REQUIREMENT: Part A — Lists use map() with a unique database ID and a search filter.
// REQUIREMENT: Part A — Controlled Forms manage the add/edit fields.
// REQUIREMENT: Part B — Forms show errors, keep entered values and disable submit while saving.
// REQUIREMENT: Part B — Confirm before delete and show success/error feedback.
import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import EmptyState from "../components/EmptyState";
import FeedbackMessage from "../components/FeedbackMessage";
import LoadingState from "../components/LoadingState";

const emptyForm = { title: "", course: "", resourceType: "offline", link: "" };

function normalizeWebAddress(value) {
  if (!value.trim()) return "";
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    return (url.protocol === "http:" || url.protocol === "https:") && url.hostname.includes(".") ? url.href : "";
  } catch {
    return "";
  }
}

export default function Admin() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState("success");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function loadItems(searchValue = "") {
    setLoading(true);
    try {
      const response = await api.get("/notes/admin/all", { params: { search: searchValue } });
      setItems(response.data);
    } catch (error) {
      setNoticeType("error");
      setNotice(error.message || "Could not load saved items.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadItems(search);
  }, [search]);

  function changeField(event) {
    const { name, value } = event.target;
    setForm(old => ({ ...old, [name]: value }));
    setErrors(old => ({
      ...old,
      [name]: "",
      ...(name === "resourceType" && value !== "online" ? { link: "" } : {})
    }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setErrors({});
  }

  async function submitForm(event) {
    event.preventDefault();
    if (saving) return;

    const nextErrors = {};
    if (!form.title.trim()) nextErrors.title = "Title is required.";
    if (!form.course.trim()) nextErrors.course = "Course is required.";
    if (form.resourceType === "online" && !normalizeWebAddress(form.link)) {
      nextErrors.link = "Enter a valid website address for an online resource.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSaving(true);
    const payload = {
      ...form,
      link: form.resourceType === "online" ? normalizeWebAddress(form.link) : ""
    };
    try {
      if (editingId) {
        const response = await api.put(`/notes/${editingId}`, payload);
        setNotice(`${response.status}: Note updated successfully.`);
      } else {
        const response = await api.post("/notes", payload);
        setNotice(`${response.status}: Note added successfully.`);
      }
      setNoticeType("success");
      resetForm();
      await loadItems(search);
    } catch (error) {
      setNoticeType("error");
      setNotice(error.message || "Could not save this item. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  function startEdit(item) {
    setEditingId(item._id);
    setForm({
      title: item.title,
      course: item.course || "",
      resourceType: item.resourceType || "offline",
      link: item.link || ""
    });
    setErrors({});
    setNotice("");
  }

  async function deleteItem(item) {
    if (!window.confirm(`Are you sure you want to delete “${item.title}”?`)) return;

    try {
      const response = await api.delete(`/notes/${item._id}`);
      setNoticeType("success");
      setNotice(`${response.status}: Note deleted successfully.`);
      if (editingId === item._id) resetForm();
      await loadItems(search);
    } catch (error) {
      setNoticeType("error");
      setNotice(error.message || "Could not delete this item.");
    }
  }

  const filteredItems = useMemo(
    () => items.filter(item =>
      `${item.title} ${item.course} ${item.resourceType} ${item.link}`.toLowerCase().includes(search.toLowerCase())
    ),
    [items, search]
  );

  return (
    <section className="admin-page-shell" id="p-admin">
      <div className="admin-panel">
        <div className="admin-heading">
          <div>
            <p className="admin-kicker">ADMIN WORKSPACE</p>
            <h1>Manage Notes Hub</h1>
            <p>Signed in as {user?.name} · Admin</p>
          </div>
          <span className="admin-role">Admin</span>
        </div>

        {notice && <FeedbackMessage type={noticeType}>{notice}</FeedbackMessage>}

        <form id="admin-form" className="admin-form" onSubmit={submitForm} noValidate>
          <h2>{editingId ? "Edit note" : "Add a note"}</h2>

          <label htmlFor="admin-title">Title</label>
          <input id="admin-title" name="title" value={form.title} onChange={changeField}
            placeholder="Enter note title" required aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? "admin-title-error" : undefined} />
          {errors.title && <small id="admin-title-error" className="admin-error" role="alert">{errors.title}</small>}

          <label htmlFor="admin-course">Course</label>
          <input id="admin-course" name="course" value={form.course} onChange={changeField}
            placeholder="Enter course name" required aria-invalid={Boolean(errors.course)}
            aria-describedby={errors.course ? "admin-course-error" : undefined} />
          {errors.course && <small id="admin-course-error" className="admin-error" role="alert">{errors.course}</small>}

          <label htmlFor="admin-type">Resource type</label>
          <select id="admin-type" name="resourceType" value={form.resourceType} onChange={changeField}>
            <option value="offline">Offline notes</option><option value="online">Online resource</option>
          </select>

          <label htmlFor="admin-link">Website link (for online resources)</label>
          <input id="admin-link" name="link" type="text" inputMode="url" value={form.link} onChange={changeField}
            placeholder="https://example.com" aria-invalid={Boolean(errors.link)}
            aria-describedby={errors.link ? "admin-link-error" : undefined} />
          {errors.link && <small id="admin-link-error" className="admin-error" role="alert">{errors.link}</small>}

          <div className="admin-actions">
            <button className="admin-primary" type="submit" disabled={saving}>
              {saving ? "Saving..." : editingId ? "Save changes" : "Add note"}
            </button>
            {editingId && <button className="admin-secondary" type="button" onClick={resetForm}>Cancel edit</button>}
          </div>
        </form>

        <div className="admin-list-head">
          <div><h2>Saved notes</h2><p>{items.length} item(s)</p></div>
          <label className="admin-search-label" htmlFor="admin-search">
            Search items
            <input id="admin-search" type="search" value={search} onChange={event => setSearch(event.target.value)}
              placeholder="Search title or type" aria-label="Search saved items" />
          </label>
        </div>

        {loading ? <LoadingState /> : filteredItems.length === 0 ? (
          <EmptyState title={items.length === 0 ? "No items yet" : "No matching items found"}
            message={items.length === 0 ? "Add your first item above." : "Try another search term."} />
        ) : (
          <div className="admin-items">
            {filteredItems.map(item => (
              <article className="admin-item" key={item._id}>
                <div>
                  <span className="admin-type">{item.resourceType === "online" ? "Online" : "Offline"}</span>
                  <h3>{item.title}</h3>
                  <p>{item.course}</p>{item.link && <a href={item.link} target="_blank" rel="noreferrer">Open website</a>}
                </div>
                <div className="admin-item-actions">
                  <button type="button" onClick={() => startEdit(item)} aria-label={`Edit ${item.title}`}>Edit</button>
                  <button type="button" onClick={() => deleteItem(item)} aria-label={`Delete ${item.title}`}>Delete</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
