
import html from "../legacy/pages/study.html?raw";
import LegacyPage from "../components/LegacyPage";
import LegacyFormPortal from "../components/LegacyFormPortal";
import useFormFields from "../hooks/useFormFields";

// REQUIREMENT: Part A — Controlled Forms (React stores exam and daily-plan field values).
// REQUIREMENT: Part B — Forms (validate required values, show field errors, preserve values after errors).
// REQUIREMENT: Part B — Feedback (disable each submit button briefly while the existing page saves the item).
export default function Study() {
  const examForm = useFormFields(
    { title: "", date: "" },
    "uniloop-form-reset:exam",
    values => {
      const errors = {};

      if (!values.title.trim()) errors.title = "Enter an exam name.";
      if (!values.date) errors.date = "Choose the exam date.";

      return errors;
    }
  );

  // REQUIREMENT: Part A — Daily Study Schedule has Subject and Time fields only.
  const planForm = useFormFields(
    { subject: "", time: "" },
    "uniloop-form-reset:plan",
    values => {
      const errors = {};

      if (!values.subject.trim()) errors.subject = "Enter a subject.";
      if (!values.time) errors.time = "Choose a study time.";

      return errors;
    }
  );

  return (
    <LegacyPage pageName="study" html={html}>
      <LegacyFormPortal targetId="exam-form-mount">
        <form
          id="exam-form"
          noValidate
          onSubmitCapture={examForm.handleSubmitCapture}
          className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto_auto]"
        >
          <div>
            <label className="sr-only" htmlFor="exam-title">
              Exam name
            </label>
            <input
              id="exam-title"
              name="title"
              className="form-field"
              required
              placeholder="Exam name"
              value={examForm.values.title}
              onChange={examForm.handleChange}
              aria-invalid={Boolean(examForm.errors.title)}
              aria-describedby={
                examForm.errors.title ? "exam-title-error" : undefined
              }
            />
            {examForm.errors.title && (
              <p
                id="exam-title-error"
                className="mt-1 text-xs text-rose-600"
                role="alert"
              >
                {examForm.errors.title}
              </p>
            )}
          </div>

          <div>
            <label className="sr-only" htmlFor="exam-date">
              Exam date
            </label>
            <input
              id="exam-date"
              name="date"
              type="date"
              className="form-field"
              required
              value={examForm.values.date}
              onChange={examForm.handleChange}
              aria-invalid={Boolean(examForm.errors.date)}
              aria-describedby={
                examForm.errors.date ? "exam-date-error" : undefined
              }
            />
            {examForm.errors.date && (
              <p
                id="exam-date-error"
                className="mt-1 text-xs text-rose-600"
                role="alert"
              >
                {examForm.errors.date}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={examForm.submitting}
            className="button gradient-background px-5 py-3 text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {examForm.submitting ? "Adding..." : "Add"}
          </button>
        </form>
      </LegacyFormPortal>

      <LegacyFormPortal targetId="plan-form-mount">
        <form
          id="study-plan-form"
          noValidate
          onSubmitCapture={planForm.handleSubmitCapture}
          className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto_auto]"
        >
          <div>
            <label className="sr-only" htmlFor="study-plan-subject">
              Subject
            </label>
            <input
              id="study-plan-subject"
              name="subject"
              className="form-field"
              required
              placeholder="Enter subject"
              value={planForm.values.subject}
              onChange={planForm.handleChange}
              aria-invalid={Boolean(planForm.errors.subject)}
              aria-describedby={
                planForm.errors.subject ? "study-subject-error" : undefined
              }
            />
            {planForm.errors.subject && (
              <p
                id="study-subject-error"
                className="mt-1 text-xs text-rose-600"
                role="alert"
              >
                {planForm.errors.subject}
              </p>
            )}
          </div>

          <div>
            <label className="sr-only" htmlFor="study-plan-time">
              Study time
            </label>
            <input
              id="study-plan-time"
              name="time"
              type="time"
              className="form-field"
              required
              value={planForm.values.time}
              onChange={planForm.handleChange}
              aria-invalid={Boolean(planForm.errors.time)}
              aria-describedby={
                planForm.errors.time ? "study-time-error" : undefined
              }
            />
            {planForm.errors.time && (
              <p
                id="study-time-error"
                className="mt-1 text-xs text-rose-600"
                role="alert"
              >
                {planForm.errors.time}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={planForm.submitting}
            className="button gradient-background px-5 py-3 text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {planForm.submitting ? "Adding..." : "Add"}
          </button>
        </form>
      </LegacyFormPortal>
    </LegacyPage>
  );
}
