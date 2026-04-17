// No extra code needed because we directly use firebase.auth()
// But we keep this file for modularity and future extensions.
// The actual auth logic is in login.html/signup.html and app.js.
// However, we'll add a helper to get current user.

function getCurrentUser() {
  return firebase.auth().currentUser;
}

function onAuthStateChanged(callback) {
  return firebase.auth().onAuthStateChanged(callback);
}

// Expose globally (already attached to window)
window.getCurrentUser = getCurrentUser;
window.onAuthStateChanged = onAuthStateChanged;