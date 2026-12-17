// REQUIREMENT: Part A — Controlled Forms (React state is the source of truth for every field).
// REQUIREMENT: Part B — Forms (field errors, disabled submit state and retained values after errors).
import { useCallback, useEffect, useRef, useState } from "react";

// Shared hook for React forms mounted inside the original UniCircle page templates.
export default function useFormFields(initialValues, resetEvent, validate) {
  const initialValuesRef = useRef(initialValues);
  const validateRef = useRef(validate);
  const submittingRef = useRef(false);
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  validateRef.current = validate;

  useEffect(() => {
    if (!resetEvent) return undefined;

    // The original page sends this only after the API/save succeeds.
    const resetFields = () => {
      setValues(initialValuesRef.current);
      setErrors({});
      setSubmitting(false);
      submittingRef.current = false;
    };

    // An API error re-enables Submit but keeps the user's typed values.
    const showSubmitAgain = () => {
      setSubmitting(false);
      submittingRef.current = false;
    };

    const errorEvent = resetEvent.replace("reset", "error");
    window.addEventListener(resetEvent, resetFields);
    window.addEventListener(errorEvent, showSubmitAgain);

    return () => {
      window.removeEventListener(resetEvent, resetFields);
      window.removeEventListener(errorEvent, showSubmitAgain);
    };
  }, [resetEvent]);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues(current => ({ ...current, [name]: value }));
    setErrors(current => ({
      ...current,
      [name]: "",
      ...(name === "type" && value !== "online" ? { link: "" } : {})
    }));
  }

  // Validate before the original page script receives the submit event.
  function validateValues(nextValues = values) {
    const nextErrors = validateRef.current ? validateRef.current(nextValues) : {};
    setErrors(nextErrors || {});
    return Object.keys(nextErrors || {}).length === 0;
  }

  function handleSubmitCapture(event) {
    if (submittingRef.current) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    if (!validateValues()) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    setSubmitting(true);
    submittingRef.current = true;
  }

  const updateSubmitting = useCallback(nextValue => {
    const isSubmitting = Boolean(nextValue);
    setSubmitting(isSubmitting);
    submittingRef.current = isSubmitting;
  }, []);

  return {
    values,
    errors,
    submitting,
    handleChange,
    handleSubmitCapture,
    validateValues,
    setValues,
    setErrors,
    updateSubmitting
  };
}
