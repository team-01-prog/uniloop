import { useEffect, useState } from "react";
import html from "../legacy/pages/cv.html?raw";
import LegacyPage from "../components/LegacyPage";
import LegacyFormPortal from "../components/LegacyFormPortal";
import useFormFields from "../hooks/useFormFields";
import { getUserItem } from "../utils/userStorage";

// Read saved CV fields once so the controlled React inputs match the original preview script.
// REQUIREMENT: Part A — Controlled form inputs update the CV preview as values change.
// REQUIREMENT: Part B — Consistency and accessible labels use the shared site styles.
function getSavedCvFields() {
  try {
    const saved = getUserItem("ul_cv", {});
    return {
      template: saved._t || "classic",
      name: saved.name || "",
      email: saved.email || "",
      phone: saved.phone || "",
      education: saved.edu || "",
      skills: saved.skills || "",
      experience: saved.exp || "",
      projects: saved.proj || ""
    };
  } catch {
    return {
      template: "classic",
      name: "",
      email: "",
      phone: "",
      education: "",
      skills: "",
      experience: "",
      projects: ""
    };
  }
}

// The CV editor fields are controlled by React; the existing script builds the live preview.
export default function CVBuilder() {
  const [saveError, setSaveError] = useState("");
  const {
    values,
    errors,
    submitting,
    handleChange,
    validateValues,
    setValues,
    setErrors,
    updateSubmitting
  } = useFormFields(getSavedCvFields(), null, current => {
    const next = {};
    if (current.email.trim() && !/^\S+@\S+\.\S+$/.test(current.email.trim())) {
      next.email = "Enter a valid email address or leave this field empty.";
    }
    return next;
  });

  useEffect(() => {
    const loadSavedCv = event => {
      if (event.detail) setValues(current => ({ ...current, ...event.detail }));
    };
    const saveComplete = () => updateSubmitting(false);
    const saveFailed = event => {
      updateSubmitting(false);
      setSaveError(event.detail?.message || "Could not save your CV. Please try again.");
    };

    window.addEventListener("uniloop-cv-load", loadSavedCv);
    window.addEventListener("uniloop-cv-saved", saveComplete);
    window.addEventListener("uniloop-cv-error", saveFailed);
    return () => {
      window.removeEventListener("uniloop-cv-load", loadSavedCv);
      window.removeEventListener("uniloop-cv-saved", saveComplete);
      window.removeEventListener("uniloop-cv-error", saveFailed);
    };
  }, [setValues, setErrors, updateSubmitting]);

  function handleSaveCapture(event) {
    if (submitting) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    if (!validateValues()) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    setErrors({});
    setSaveError("");
    updateSubmitting(true);
  }
  return <LegacyPage pageName="cv" html={html}>
      <LegacyFormPortal targetId="cv-form-mount">
        <form id="cv-form" className="glass-card space-y-3 rounded-3xl p-6" onSubmit={event => event.preventDefault()}>
          <div className="grid grid-cols-2 gap-3">
            <label className="sr-only" htmlFor="cv-template">CV template</label><select id="cv-template" name="template" className="form-field" value={values.template} onChange={handleChange}><option value="classic">Classic</option><option value="band">Modern banner</option><option value="side">Sidebar</option><option value="min">Minimal</option></select>
            <div id="cv-color-options" className="flex items-center gap-2" role="group" aria-label="Color" />
          </div>
          <label className="sr-only" htmlFor="cv-name">Full name</label><input id="cv-name" name="name" className="form-field" placeholder="Full name" value={values.name} onChange={handleChange} />
          <label className="sr-only" htmlFor="cv-email">Email</label><input id="cv-email" name="email" type="email" className="form-field" placeholder="Email" value={values.email} onChange={handleChange} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "cv-email-error" : undefined} />
          {errors.email && <p id="cv-email-error" className="text-xs text-rose-600" role="alert">{errors.email}</p>}
          <label className="sr-only" htmlFor="cv-phone">Phone</label><input id="cv-phone" name="phone" type="tel" className="form-field" placeholder="Phone" value={values.phone} onChange={handleChange} />
          <label className="sr-only" htmlFor="cv-education">Education</label><textarea id="cv-education" name="education" className="form-field" rows="3" placeholder="Education (one per line)" value={values.education} onChange={handleChange} />
          <label className="sr-only" htmlFor="cv-skills">Skills</label><input id="cv-skills" name="skills" className="form-field" placeholder="Skills, comma separated" value={values.skills} onChange={handleChange} />
          <label className="sr-only" htmlFor="cv-experience">Experience or activities</label><textarea id="cv-experience" name="experience" className="form-field" rows="3" placeholder="Experience / activities" value={values.experience} onChange={handleChange} />
          <label className="sr-only" htmlFor="cv-projects">Projects</label><textarea id="cv-projects" name="projects" className="form-field" rows="3" placeholder="Projects" value={values.projects} onChange={handleChange} />
          {saveError && <p className="text-xs text-rose-600" role="alert">{saveError}</p>}
          <button id="cv-save-button" type="button" onClickCapture={handleSaveCapture} disabled={submitting} className="button gradient-background px-6 py-3 text-white disabled:cursor-not-allowed disabled:opacity-60">{submitting ? "Saving CV..." : "Print / Save as PDF"}</button>
        </form>
      </LegacyFormPortal>
    </LegacyPage>;
}
