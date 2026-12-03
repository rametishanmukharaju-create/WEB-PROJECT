const form = document.getElementById("login-form");
const loginStep = document.getElementById("login-step");
const workoutChoice = document.getElementById("workout-choice");
const gymChoice = document.getElementById("gym-choice");
const formSide = document.querySelector(".form-side");
const formTitle = document.getElementById("form-title");
const formIntro = document.getElementById("form-intro");
const passwordInput = document.getElementById("password");
const submitButton = form.querySelector(".submit");
const submitLabel = document.getElementById("submit-label");
const modePrompt = document.getElementById("mode-prompt");
const modeToggle = document.getElementById("mode-toggle");
const authMessage = document.getElementById("auth-message");
const choiceMessage = document.getElementById("choice-message");
const signedInAs = document.getElementById("signed-in-as");
const logoutButton = document.getElementById("logout-button");

let isRegisterMode = false;

function showMessage(element, message) {
  element.textContent = message;
  element.hidden = !message;
}

function getRequestError(error, fallback) {
  if (error instanceof TypeError) {
    return 'Cannot reach Flask. Start the "Flask: Move Club" launch configuration in VS Code.';
  }
  return error instanceof Error ? error.message : fallback;
}

async function readJsonResponse(response) {
  const body = await response.text();
  if (!body.trim()) {
    const endpoint = new URL(response.url).pathname;
    throw new Error(`The server returned an empty response for ${endpoint} (HTTP ${response.status}). Start "Flask: Move Club" in VS Code and open http://127.0.0.1:5001/login.html.`);
  }

  try {
    return JSON.parse(body);
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error('The server returned an invalid response. Start "Flask: Move Club" in VS Code and open http://127.0.0.1:5001/login.html.');
    }
    throw error;
  }
}

function showLogin() {
  loginStep.hidden = false;
  workoutChoice.hidden = true;
  formSide.setAttribute("aria-labelledby", "form-title");
}

function showWorkoutChoice(email) {
  form.reset();
  loginStep.hidden = true;
  workoutChoice.hidden = false;
  signedInAs.textContent = `Signed in as ${email}`;
  showMessage(authMessage, "");
  showMessage(choiceMessage, "");
  formSide.setAttribute("aria-labelledby", "choice-title");
  gymChoice.focus();
}

function setRegisterMode(registering) {
  isRegisterMode = registering;
  formTitle.textContent = registering ? "Create your account." : "Welcome back.";
  formIntro.textContent = registering
    ? "Create an account to save your sign-in and choose a workout."
    : "Sign in to choose your workout.";
  submitLabel.textContent = registering ? "Create account" : "Sign in";
  modePrompt.textContent = registering ? "Already a member?" : "New to Move Club?";
  modeToggle.textContent = registering ? "Sign in" : "Create an account";
  passwordInput.autocomplete = registering ? "new-password" : "current-password";
  showMessage(authMessage, "");
}

modeToggle.addEventListener("click", () => {
  setRegisterMode(!isRegisterMode);
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  showMessage(authMessage, "");
  submitButton.disabled = true;
  submitLabel.textContent = "Please wait...";

  const formData = new FormData(form);
  const endpoint = isRegisterMode ? "/api/register" : "/api/login";
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: formData.get("email"),
        password: formData.get("password"),
      }),
    });
    const result = await readJsonResponse(response);
    if (!response.ok) {
      throw new Error(result.error || "Unable to sign in.");
    }

    showWorkoutChoice(result.email);
  } catch (error) {
    showMessage(authMessage, getRequestError(error, "Unable to sign in. Please try again."));
  } finally {
    submitButton.disabled = false;
    submitLabel.textContent = isRegisterMode ? "Create account" : "Sign in";
  }
});

logoutButton.addEventListener("click", async () => {
  showMessage(choiceMessage, "");
  logoutButton.disabled = true;
  try {
    const response = await fetch("/api/logout", { method: "POST" });
    const result = await readJsonResponse(response);
    if (!response.ok) {
      throw new Error(result.error || "Unable to sign out.");
    }
    showLogin();
    setRegisterMode(false);
  } catch (error) {
    showMessage(choiceMessage, getRequestError(error, "Unable to sign out. Please try again."));
  } finally {
    logoutButton.disabled = false;
  }
});

async function restoreSession() {
  try {
    const response = await fetch("/api/session");
    const result = await readJsonResponse(response);
    if (!response.ok) {
      throw new Error(result.error || "Unable to check your sign-in.");
    }
    if (result.authenticated) {
      showWorkoutChoice(result.email);
    }
  } catch (error) {
    showMessage(authMessage, getRequestError(error, "Unable to check your sign-in."));
  }
}

restoreSession();
