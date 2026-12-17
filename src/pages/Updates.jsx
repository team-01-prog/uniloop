import html from "../legacy/pages/updates.html?raw";
import LegacyPage from "../components/LegacyPage";
import LegacyFormPortal from "../components/LegacyFormPortal";
import useFormFields from "../hooks/useFormFields";

// REQUIREMENT: Part A — Controlled Forms (deadline values are managed by React state).
// REQUIREMENT: Part B — Forms (field-level validation, retained typed values after errors, and disabled submit state).
export default function Updates() {
  const { values, errors, submitting, handleChange, handleSubmitCapture } = useFormFields({
    title: "",
    deadline: ""
  }, "uniloop-form-reset:updates", values => {
    const next = {};
    if (!values.title.trim()) next.title = "Enter a deadline title.";
    if (!values.deadline || Number.isNaN(new Date(values.deadline).getTime())) next.deadline = "Choose a valid deadline date and time.";
    return next;
  });

  return <LegacyPage pageName="updates" html={html}>
      <LegacyFormPortal targetId="updates-form-mount">
        <form id="updates-form" noValidate onSubmitCapture={handleSubmitCapture} className="glass-card mt-8 grid gap-3 rounded-3xl p-6 sm:grid-cols-4">
          <div className="sm:col-span-2">
            <label className="sr-only" htmlFor="updates-title">Deadline title</label>
            <input id="updates-title" name="title" required className="form-field" placeholder="Deadline (e.g. DS Assignment 3)" value={values.title} onChange={handleChange} aria-invalid={Boolean(errors.title)} aria-describedby={errors.title ? "updates-title-error" : undefined} />
            {errors.title && <p id="updates-title-error" className="mt-1 text-xs text-rose-600" role="alert">{errors.title}</p>}
          </div>
          <div>
            <label className="sr-only" htmlFor="updates-description">Deadline date and time</label>
            <input id="updates-description" name="deadline" type="datetime-local" required className="form-field" value={values.deadline} onChange={handleChange} aria-invalid={Boolean(errors.deadline)} aria-describedby={errors.deadline ? "updates-deadline-error" : undefined} />
            {errors.deadline && <p id="updates-deadline-error" className="mt-1 text-xs text-rose-600" role="alert">{errors.deadline}</p>}
          </div>
          <button type="submit" disabled={submitting} className="button gradient-background px-5 py-3 text-white disabled:cursor-not-allowed disabled:opacity-60">{submitting ? "Adding..." : "Add"}</button>
        </form>
      </LegacyFormPortal>
    </LegacyPage>;
}
