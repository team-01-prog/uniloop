// Get the currently logged-in student's email.
export function getCurrentUserEmail() {
  try {
    const email = JSON.parse(localStorage.getItem("ul_session") || "null");
    const users = JSON.parse(localStorage.getItem("ul_users") || "{}");
    if (email && users[email]) {
      return email;
    }
    return null;
  } catch {
    return null;
  }
}

// Create a separate storage key for each student.
function getUserKey(key) {
  const email = getCurrentUserEmail();
  if (!email) {
    return null;
  }
  return `ul_user_${encodeURIComponent(email)}_${key}`;
}

// Read data belonging to the logged-in student.
export function getUserItem(key, defaultValue) {
  const storageKey = getUserKey(key);
  if (!storageKey) {
    return defaultValue;
  }
  try {
    return JSON.parse(localStorage.getItem(storageKey) || JSON.stringify(defaultValue));
  } catch {
    return defaultValue;
  }
}

// Save data belonging to the logged-in student.
export function setUserItem(key, value) {
  const storageKey = getUserKey(key);
  if (!storageKey) {
    return;
  }
  localStorage.setItem(storageKey, JSON.stringify(value));
}
