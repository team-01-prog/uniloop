import html from "../legacy/pages/contact.html?raw";
import LegacyPage from "../components/LegacyPage";
import LegacyFormPortal from "../components/LegacyFormPortal";
import useFormFields from "../hooks/useFormFields";

// REQUIREMENT: Part A — Controlled Form (React state manages every contact field).
// REQUIREMENT: Part B — Forms and feedback (field errors appear beside inputs; typed values stay after errors).
// REQUIREMENT: Part B — Accessibility (each field has a connected label and error description).
export default function Contact() {
  const { values, errors, submitting, handleChange, handleSubmitCapture } = useFormFields({
    name: "",
    email: "",
    topic: "General question",
    message: ""
  }, "uniloop-form-reset:contact", values => {
    const next = {};
    if (!values.name.trim()) next.name = "Enter your name.";
    if (!values.email.trim()) next.email = "Enter your email address.";
    else if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) next.email = "Enter a valid email address.";
    if (!values.message.trim()) next.message = "Enter a message before sending.";
    return next;
  });

  return <LegacyPage pageName="contact" html={html}>
      <LegacyFormPortal targetId="contact-form-mount">
        <form id="contact-form" noValidate onSubmitCapture={handleSubmitCapture} className="glass-card rounded-[2rem] p-8 md:p-12">
          <h2 className="display-font text-3xl font-bold">Send us a message</h2>
          <p className="mt-2 text-sm muted-text">Fill in the form and your email app will open with the message ready to send.</p>
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="contact-name" className="mb-2 block text-sm font-semibold">Full name</label>
              <input id="contact-name" name="name" className="form-field" required autoComplete="name" placeholder="Your name" value={values.name} onChange={handleChange} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "contact-name-error" : undefined} />
              {errors.name && <p id="contact-name-error" className="mt-1 text-xs text-rose-600" role="alert">{errors.name}</p>}
            </div>
            <div>
              <label htmlFor="contact-email" className="mb-2 block text-sm font-semibold">Email address</label>
              <input id="contact-email" name="email" type="email" className="form-field" required autoComplete="email" placeholder="you@university.edu" value={values.email} onChange={handleChange} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "contact-email-error" : undefined} />
              {errors.email && <p id="contact-email-error" className="mt-1 text-xs text-rose-600" role="alert">{errors.email}</p>}
            </div>
          </div>
          <div className="mt-5">
            <label htmlFor="contact-topic" className="mb-2 block text-sm font-semibold">What is this about?</label>
            <select id="contact-topic" name="topic" className="form-field" value={values.topic} onChange={handleChange}>
              <option>General question</option><option>Early access</option><option>Partnership</option><option>Feedback or bug report</option><option>Other</option>
            </select>
          </div>
          <div className="mt-5">
            <label htmlFor="contact-message" className="mb-2 block text-sm font-semibold">Your message</label>
            <textarea id="contact-message" name="message" className="form-field" rows="8" maxLength="1000" required placeholder="Tell us how we can help" value={values.message} onChange={handleChange} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? "contact-message-error contact-message-character-count" : "contact-message-character-count"} />
            {errors.message && <p id="contact-message-error" className="mt-1 text-xs text-rose-600" role="alert">{errors.message}</p>}
            <p id="contact-message-character-count" className="mt-1 text-right text-xs muted-text">{values.message.length} / 1000</p>
          </div>
          <button type="submit" disabled={submitting} className="button gradient-background mt-4 w-full py-4 text-base text-white disabled:cursor-not-allowed disabled:opacity-60" style={{ boxShadow: "var(--glow)" }}>
            {submitting ? "Preparing message..." : "Send message"}
          </button>
          <p id="contact-form-message" className="mt-4 text-sm font-semibold" role="status" aria-live="polite" />
        </form>
      </LegacyFormPortal>
    </LegacyPage>;
}
