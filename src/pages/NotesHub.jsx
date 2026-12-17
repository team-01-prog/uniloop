import html from "../legacy/pages/notes-hub.html?raw";
import LegacyPage from "../components/LegacyPage";
import LegacyFormPortal from "../components/LegacyFormPortal";
import useFormFields from "../hooks/useFormFields";

// REQUIREMENT: Part A — Controlled Forms (React state stores saved-resource fields).
// REQUIREMENT: Part B — Forms (show field errors, keep typed values after errors, and disable submit while saving).
function isValidWebAddress(value) {
  if (!value.trim()) return false;
  try {
    const parsed = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    return Boolean(parsed.hostname.includes("."));
  } catch {
    return false;
  }
}

export default function NotesHub() {
  const { values, errors, submitting, handleChange, handleSubmitCapture } = useFormFields({
    title: "",
    course: "",
    type: "offline",
    link: ""
  }, "uniloop-form-reset:notes", values => {
    const next = {};
    if (!values.title.trim()) next.title = "Enter a resource title.";
    if (!values.course.trim()) next.course = "Enter the course name.";
    if (values.type === "online" && !isValidWebAddress(values.link)) next.link = "Enter a valid website address.";
    return next;
  });

  return <LegacyPage pageName="notes-hub" html={html}>
      <LegacyFormPortal targetId="notes-form-mount">
        <form id="notes-form" noValidate onSubmitCapture={handleSubmitCapture} className="glass-card mt-4 grid gap-3 rounded-3xl p-6 sm:grid-cols-4">
          <div>
            <label className="sr-only" htmlFor="notes-title">Resource title</label>
            <input id="notes-title" name="title" required className="form-field" placeholder="Title" value={values.title} onChange={handleChange} aria-invalid={Boolean(errors.title)} aria-describedby={errors.title ? "notes-title-error" : undefined} />
            {errors.title && <p id="notes-title-error" className="mt-1 text-xs text-rose-600" role="alert">{errors.title}</p>}
          </div>
          <div>
            <label className="sr-only" htmlFor="notes-course">Course</label>
            <input id="notes-course" name="course" required className="form-field" placeholder="Course" value={values.course} onChange={handleChange} aria-invalid={Boolean(errors.course)} aria-describedby={errors.course ? "notes-course-error" : undefined} />
            {errors.course && <p id="notes-course-error" className="mt-1 text-xs text-rose-600" role="alert">{errors.course}</p>}
          </div>
          <div>
            <label className="sr-only" htmlFor="notes-type">Resource type</label>
            <select id="notes-type" name="type" className="form-field" value={values.type} onChange={handleChange}><option value="offline">Offline notes</option><option value="online">Online resource</option></select>
          </div>
          <div className="sm:col-span-2">
            <label className="sr-only" htmlFor="notes-link">Online resource link</label>
            <input id="notes-link" name="link" type="text" inputMode="url" className="form-field" placeholder="Paste website link (e.g. https://example.com or www.example.com)" style={{ display: "none" }} value={values.link} onChange={handleChange} aria-invalid={Boolean(errors.link)} aria-describedby={errors.link ? "notes-link-error" : undefined} />
            {errors.link && <p id="notes-link-error" className="mt-1 text-xs text-rose-600" role="alert">{errors.link}</p>}
          </div>
          <button type="submit" disabled={submitting} className="button gradient-background px-5 py-3 text-white disabled:cursor-not-allowed disabled:opacity-60">{submitting ? "Adding..." : "Add"}</button>
        </form>
      </LegacyFormPortal>
    </LegacyPage>;
}
