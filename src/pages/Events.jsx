import html from "../legacy/pages/events.html?raw";
import LegacyPage from "../components/LegacyPage";
import LegacyFormPortal from "../components/LegacyFormPortal";
import useFormFields from "../hooks/useFormFields";

// REQUIREMENT: Part A — Controlled Forms (event values are stored in React state).
// REQUIREMENT: Part B — Forms (validate required fields and online links before saving; preserve values after errors).
// REQUIREMENT: Part B — Feedback (show a field-level message and disable the submit button during submission).
function isValidWebAddress(value) {
  if (!value.trim()) return false;
  try {
    const parsed = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    return /^https?:$/.test(parsed.protocol) && parsed.hostname.includes(".");
  } catch {
    return false;
  }
}

function isValidMapUrl(value) {
  try {
    const parsed = new URL(value);
    return /^https?:$/.test(parsed.protocol);
  } catch {
    return false;
  }
}

export default function Events() {
  const { values, errors, submitting, handleChange, handleSubmitCapture } = useFormFields({
    title: "",
    date: "",
    type: "campus",
    campus: "NUST Islamabad",
    venue: "",
    map: "",
    link: ""
  }, "uniloop-form-reset:events", values => {
    const next = {};
    if (!values.title.trim()) next.title = "Enter an event name.";
    if (!values.date) next.date = "Choose the event date.";
    if (values.type === "online" && !isValidWebAddress(values.link)) next.link = "Enter a valid online event URL.";
    if (values.map.trim() && !isValidMapUrl(values.map)) next.map = "Enter a map URL starting with http:// or https://.";
    return next;
  });

  return <LegacyPage pageName="events" html={html}>
      <LegacyFormPortal targetId="events-form-mount">
        <form id="event-form" noValidate onSubmitCapture={handleSubmitCapture} className="glass-card mt-8 grid gap-3 rounded-3xl p-6 sm:grid-cols-2">
          <div>
            <label className="sr-only" htmlFor="event-title">Event name</label>
            <input id="event-title" name="title" required className="form-field" placeholder="Event name" value={values.title} onChange={handleChange} aria-invalid={Boolean(errors.title)} aria-describedby={errors.title ? "event-title-error" : undefined} />
            {errors.title && <p id="event-title-error" className="mt-1 text-xs text-rose-600" role="alert">{errors.title}</p>}
          </div>
          <div>
            <label className="sr-only" htmlFor="event-date">Event date</label>
            <input id="event-date" name="date" type="date" required className="form-field" value={values.date} onChange={handleChange} aria-invalid={Boolean(errors.date)} aria-describedby={errors.date ? "event-date-error" : undefined} />
            {errors.date && <p id="event-date-error" className="mt-1 text-xs text-rose-600" role="alert">{errors.date}</p>}
          </div>
          <div>
            <label className="sr-only" htmlFor="event-type">Event type</label>
            <select id="event-type" name="type" className="form-field" value={values.type} onChange={handleChange}><option value="campus">Campus</option><option value="online">Online</option></select>
          </div>
          <div>
            <label className="sr-only" htmlFor="event-campus">Campus</label>
            <select id="event-campus" name="campus" className="form-field" value={values.campus} onChange={handleChange}><option>NUST Islamabad</option><option>FAST-NUCES Islamabad</option><option>Air University Islamabad</option><option>International Islamic University Islamabad</option><option>Bahria University Islamabad</option><option>Other campus</option></select>
          </div>
          <div className="sm:col-span-2">
            <label className="sr-only" htmlFor="event-venue">Venue</label>
            <input id="event-venue" name="venue" className="form-field" placeholder="Venue (e.g. Auditorium, Block C)" value={values.venue} onChange={handleChange} />
          </div>
          <div>
            <label className="sr-only" htmlFor="event-map-link">Google Maps link</label>
            <input id="event-map-link" name="map" type="url" className="form-field" placeholder="Google Maps link (optional)" value={values.map} onChange={handleChange} aria-invalid={Boolean(errors.map)} aria-describedby={errors.map ? "event-map-error" : undefined} />
            {errors.map && <p id="event-map-error" className="mt-1 text-xs text-rose-600" role="alert">{errors.map}</p>}
          </div>
          <label className="sr-only" htmlFor="event-online-link">Online event link</label>
          <input id="event-online-link" name="link" type="text" inputMode="url" className="form-field sm:col-span-2" placeholder="Online event link (e.g. https://meet.google.com/...)" style={{ display: "none" }} value={values.link} onChange={handleChange} aria-invalid={Boolean(errors.link)} aria-describedby={errors.link ? "event-link-error" : undefined} />
          {errors.link && <p id="event-link-error" className="text-xs text-rose-600 sm:col-span-2" role="alert">{errors.link}</p>}
          <button id="event-location-button" type="button" className="button glass-card px-5 py-3">📍 Share my location</button>
          <button type="submit" disabled={submitting} className="button gradient-background px-5 py-3 text-white sm:col-span-2 disabled:cursor-not-allowed disabled:opacity-60">{submitting ? "Adding event..." : "Add event"}</button>
        </form>
      </LegacyFormPortal>
    </LegacyPage>;
}
