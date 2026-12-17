// REQUIREMENT: Part A — useState (stores tab selection, controlled form values, validation errors, feedback, and loading).
// REQUIREMENT: Part A — Controlled Forms (Login and Register inputs use value/onChange and validate before submit).
// REQUIREMENT: Part B — Forms (labels, field-level errors, disabled submit state, and retained values after errors).
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import FeedbackMessage from "../components/FeedbackMessage";

// React-controlled login and registration forms. Existing sample CSS classes keep the same design.
export default function Login() {
  const {
    login,
    register
  } = useAuth();
  const [activeTab, setActiveTab] = useState("in");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [name, setName] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState({});
  const [messageType, setMessageType] = useState("error");
  const [loading, setLoading] = useState(false);

  // The legacy hash router sends this event when the Login page opens so the default tab is selected.
  useEffect(() => {
    const selectAuthTab = event => {
      // Part A - React: select the requested Login or Sign up tab from the home-page action.
      // Part B - Usability: Create Account opens the registration form directly.
      setActiveTab(event.detail === "up" ? "up" : "in");
      setMessage("");
      setErrors({});
    };
    window.addEventListener("uniloop-auth-tab", selectAuthTab);
    return () => window.removeEventListener("uniloop-auth-tab", selectAuthTab);
  }, []);
  function showMessage(text, type = "error") {
    setMessage(text);
    setMessageType(type);
  }
  async function handleLogin(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!loginEmail.trim()) nextErrors.loginEmail = "Email is required.";else if (!/^\S+@\S+\.\S+$/.test(loginEmail.trim())) nextErrors.loginEmail = "Enter a valid email address.";
    if (!loginPassword) nextErrors.loginPassword = "Password is required.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setLoading(true);
    showMessage("");
    try {
      await login({
        email: loginEmail.trim().toLowerCase(),
        password: loginPassword
      });
      const nextPage = sessionStorage.getItem("ul_next") || "home";
      sessionStorage.removeItem("ul_next");
      window.location.hash = `#/${nextPage}`;
      // Reload legacy sections with the newly signed-in student's private data.
      window.location.reload();
    } catch (error) {
      showMessage(error.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }
  async function handleRegister(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!name.trim()) nextErrors.name = "Name is required.";
    if (!registerEmail.trim()) nextErrors.registerEmail = "Email is required.";else if (!/^\S+@\S+\.\S+$/.test(registerEmail.trim())) nextErrors.registerEmail = "Enter a valid email address.";
    if (!registerPassword) nextErrors.registerPassword = "Password is required.";else if (registerPassword.length < 8) nextErrors.registerPassword = "Use at least 8 characters.";
    if (!confirmPassword) nextErrors.confirmPassword = "Please confirm your password.";else if (registerPassword !== confirmPassword) nextErrors.confirmPassword = "Passwords do not match.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setLoading(true);
    showMessage("");
    try {
      await register({
        name: name.trim(),
        email: registerEmail.trim().toLowerCase(),
        password: registerPassword
      });
      setName("");
      setRegisterEmail("");
      setErrors({});
      setRegisterPassword("");
      setConfirmPassword("");
      const nextPage = sessionStorage.getItem("ul_next") || "home";
      sessionStorage.removeItem("ul_next");
      window.location.hash = `#/${nextPage}`;
      // Reload legacy sections with the newly created student's private data.
      window.location.reload();
    } catch (error) {
      showMessage(error.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }
  return <section className="page" id="p-login">
      <div className="mx-auto max-w-md px-6 pt-14">
        <div className="glass-card rounded-3xl p-8">
          <div className="flex gap-2">
            {/* Your existing Log in and Sign up buttons */}
            <button type="button" data-tab="in" onClick={() => {
            setActiveTab("in");
            showMessage("");
            setErrors({});
          }} className={`button px-5 py-2 ${activeTab === "in" ? "gradient-background text-white" : "glass-card"}`}>Log in</button>
            <button type="button" data-tab="up" onClick={() => {
            setActiveTab("up");
            showMessage("");
            setErrors({});
          }} className={`button px-5 py-2 ${activeTab === "up" ? "gradient-background text-white" : "glass-card"}`}>Sign up</button>
          </div>

          {/* Login inputs are controlled by React state and expose form-field errors to assistive technology. */}
          {activeTab === "in" && <form id="login-form" className="mt-6 space-y-3" onSubmit={handleLogin} noValidate>
              <label className="sr-only" htmlFor="login-email">Email</label>
              <input id="login-email" type="email" required className="form-field" placeholder="Email" autoComplete="email" aria-label="Email" aria-invalid={Boolean(errors.loginEmail)} aria-describedby={errors.loginEmail ? "login-email-error" : undefined} value={loginEmail} onChange={event => {
            setLoginEmail(event.target.value);
            setErrors(old => ({
              ...old,
              loginEmail: ""
            }));
          }} />
              {errors.loginEmail && <p id="login-email-error" className="text-xs text-rose-600" role="alert">{errors.loginEmail}</p>}
              <label className="sr-only" htmlFor="login-password">Password</label>
              <div className="password-container">
                <input id="login-password" type="password" required className="form-field" placeholder="Password" autoComplete="current-password" aria-label="Password" aria-invalid={Boolean(errors.loginPassword)} aria-describedby={errors.loginPassword ? "login-password-error" : undefined} value={loginPassword} onChange={event => {
              setLoginPassword(event.target.value);
              setErrors(old => ({
                ...old,
                loginPassword: ""
              }));
            }} />
                <button type="button" className="password-toggle-button" data-password-toggle="login-password" aria-label="Show password">Show</button>
              </div>
              {errors.loginPassword && <p id="login-password-error" className="text-xs text-rose-600" role="alert">{errors.loginPassword}</p>}
              <button className="button gradient-background w-full py-3 text-white" type="submit" disabled={loading}>{loading ? "Logging in..." : "Log in"}</button>
            </form>}

          {/* Registration inputs use the same controlled-field and accessible-validation pattern. */}
          {activeTab === "up" && <form id="signup-form" className="mt-6 space-y-3" onSubmit={handleRegister} noValidate>
              <label className="sr-only" htmlFor="signup-name">Full name</label>
              <input id="signup-name" required className="form-field" placeholder="Full name" autoComplete="name" aria-label="Name" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "signup-name-error" : undefined} value={name} onChange={event => {
            setName(event.target.value);
            setErrors(old => ({
              ...old,
              name: ""
            }));
          }} />
              {errors.name && <p id="signup-name-error" className="text-xs text-rose-600" role="alert">{errors.name}</p>}
              <label className="sr-only" htmlFor="signup-email">Email</label>
              <input id="signup-email" type="email" required className="form-field" placeholder="Email (used for deadline reminders)" autoComplete="email" aria-label="Email" aria-invalid={Boolean(errors.registerEmail)} aria-describedby={errors.registerEmail ? "signup-email-error" : undefined} value={registerEmail} onChange={event => {
            setRegisterEmail(event.target.value);
            setErrors(old => ({
              ...old,
              registerEmail: ""
            }));
          }} />
              {errors.registerEmail && <p id="signup-email-error" className="text-xs text-rose-600" role="alert">{errors.registerEmail}</p>}
              <label className="sr-only" htmlFor="signup-password">Password</label>
              <div className="password-container">
                <input id="signup-password" type="password" required minLength={8} className="form-field" placeholder="Password (8+ characters)" autoComplete="new-password" aria-label="Password" aria-invalid={Boolean(errors.registerPassword)} aria-describedby={errors.registerPassword ? "signup-password-error" : undefined} value={registerPassword} onChange={event => {
              setRegisterPassword(event.target.value);
              setErrors(old => ({
                ...old,
                registerPassword: ""
              }));
            }} />
                <button type="button" className="password-toggle-button" data-password-toggle="signup-password" aria-label="Show password">Show</button>
              </div>
              {errors.registerPassword && <p id="signup-password-error" className="text-xs text-rose-600" role="alert">{errors.registerPassword}</p>}
              <label className="sr-only" htmlFor="signup-confirm-password">Confirm password</label>
              <div className="password-container">
                <input id="signup-confirm-password" type="password" required className="form-field" placeholder="Confirm password" autoComplete="new-password" aria-label="Confirm password" aria-invalid={Boolean(errors.confirmPassword)} aria-describedby={errors.confirmPassword ? "signup-confirm-password-error" : undefined} value={confirmPassword} onChange={event => {
              setConfirmPassword(event.target.value);
              setErrors(old => ({
                ...old,
                confirmPassword: ""
              }));
            }} />
                <button type="button" className="password-toggle-button" data-password-toggle="signup-confirm-password" aria-label="Show password">Show</button>
              </div>
              {errors.confirmPassword && <p id="signup-confirm-password-error" className="text-xs text-rose-600" role="alert">{errors.confirmPassword}</p>}
              <button className="button gradient-background w-full py-3 text-white" type="submit" disabled={loading}>{loading ? "Creating account..." : "Create account"}</button>
            </form>}

          <div id="auth-msg" className="mt-4 text-sm font-semibold"><FeedbackMessage type={messageType}>{message}</FeedbackMessage></div>
        </div>
      </div>
    </section>;
}