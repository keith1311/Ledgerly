import { supabase } from "./supabase.js";

const $ = (s, r = document) => r.querySelector(s),
  $$ = (s, r = document) => [...r.querySelectorAll(s)];
const icon = (el, name) => {
  const s = $(".ic", el);
  if (s) s.innerHTML = `<i class="fa-solid fa-${name}"></i>`;
};

// Change Forms
function navigate() {
  if (location.hash !== "#signin" && location.hash !== "#signup") {
    location.hash = "signin";
    return;
  }

  const isSignin = location.hash === "#signin";

  document.title = `Ledgerly – ${isSignin ? "Sign in" : "Sign up"}`;

  // Update navigation buttons
  $('[data-m="signin"]').classList.toggle("on", isSignin);
  $('[data-m="signup"]').classList.toggle("on", !isSignin);

  // Show the correct form
  $("#f-signin").hidden = !isSignin;
  $("#f-signup").hidden = isSignin;

  // Show the correct content
  $$('[data-show="signin"]').forEach((el) => {
    el.hidden = !isSignin;
  });

  $$('[data-show="signup"]').forEach((el) => {
    el.hidden = isSignin;
  });

  // Clear error messages
  $$(`[data-err^="${isSignin ? "si" : "su"}-"]`).forEach((el) => {
    el.textContent = "";
  });
}
addEventListener("hashchange", navigate);

navigate();

// Check if user is already logged in
async function checkAuth() {
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  if (!error && session?.access_token) {
    window.location.href = "index.html";
  }
}

checkAuth();

// Reload Page on Logo Click
$("#logo").addEventListener("click", () => {
  location.reload();
});

// Validation - Sign In
$("#f-signin").addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = $("#si-email").value.trim();
  const password = $("#si-pass").value;

  if (!email) {
    $('[data-err="si-email"]').textContent = "Enter your email address";
    return;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    $('[data-err="si-email"]').textContent = "Enter a valid email address";
    return;
  } else {
    $('[data-err="si-email"]').textContent = "";
  }

  if (!password) {
    $('[data-err="si-pass"]').textContent = "Enter your password";
    return;
  } else {
    $('[data-err="si-pass"]').textContent = "";
  }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || !password) {
    return;
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: email,
    password: password,
  });

  if (error) {
    if (error.message.includes("Email not confirmed")) {
      verify(email);
      return;
    } else {
      const message =
        error.message.charAt(0).toUpperCase() + error.message.slice(1);
      showToast(message, "error");
      return;
    }
  }

  location.href = "index.html";
});

// Validation - Sign Up
$("#f-signup").addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = $("#su-name").value.trim();
  const email = $("#su-email").value.trim();
  const password = $("#su-pass").value;

  if (!name) {
    $('[data-err="su-name"]').textContent = "Enter your name";
    return;
  } else {
    $('[data-err="su-name"]').textContent = "";
  }

  if (!email) {
    $('[data-err="su-email"]').textContent = "Enter your email address";
    return;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    $('[data-err="su-email"]').textContent = "Enter a valid email address";
    return;
  } else {
    $('[data-err="su-email"]').textContent = "";
  }

  if (!password) {
    $('[data-err="su-pass"]').textContent = "Enter your password";
    return;
  } else if (password.length < 8) {
    $('[data-err="su-pass"]').textContent =
      "Password must be at least 8 characters";
    return;
  } else if (
    $("#strength").textContent !== "Good password" &&
    $("#strength").textContent !== "Strong password"
  ) {
    $('[data-err="su-pass"]').textContent = "Choose a stronger password";
    return;
  } else {
    $('[data-err="su-pass"]').textContent = "";
  }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || !password) {
    return;
  }

  const { data, error } = await supabase.auth.signUp({
    email: email,
    password: password,
    options: {
      data: {
        display_name: name,
      },
    },
  });

  if (error) {
    const errorMessage =
      error.message.charAt(0).toUpperCase() + error.message.slice(1);
    showToast(errorMessage, "error");
    return;
  }

  verify(email);
  $("#f-signup").reset();
});

// Password Strength Meter
$("#su-pass").addEventListener("input", (e) => {
  const password = e.target.value;

  let score = 0;

  // Check password length
  if (password.length >= 8) {
    score++;
  }

  // Check for uppercase and lowercase letters
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) {
    score++;
  }

  // Check for numbers
  if (/\d/.test(password)) {
    score++;
  }

  // Check for special characters
  if (/[^A-Za-z0-9]/.test(password)) {
    score++;
  }

  // Determine password strength
  let level = 0;

  if (password.length > 0) {
    level = score;

    if (level === 0) {
      level = 1;
    }
  }

  // Update the meter
  $("#meter").dataset.l = level;

  // Update the strength text
  if (password.length === 0) {
    $("#strength").textContent = "Use a mix of letters, numbers and symbols.";
  } else if (level === 1) {
    $("#strength").textContent = "Weak password";
  } else if (level === 2) {
    $("#strength").textContent = "Decent password";
  } else if (level === 3) {
    $("#strength").textContent = "Good password";
  } else {
    $("#strength").textContent = "Strong password";
  }
});

// Remove error messages on input
$$("input").forEach((input) => {
  input.addEventListener("input", () => {
    const inputId = input.id;
    const errorElement = document.querySelector(
      `[data-err="${inputId.replace("-", "-")}"]`,
    );
    if (errorElement) {
      errorElement.textContent = "";
    }
  });
});

// Open verification dialog
function verify(email) {
  sessionStorage.setItem("vAttempt", 0);

  $("#vdlg").dataset.email = email;
  $("#vdlg").showModal();
  startCountdown();
}

// Submit verification code
$("#vf").addEventListener("submit", async (e) => {
  e.preventDefault();

  const code = $('input[name="code"]').value.trim();

  const { data, error } = await supabase.auth.verifyOtp({
    email: $("#vdlg").dataset.email,
    token: code,
    type: "signup",
  });

  if (error) {
    showToast("Invalid verification code. Please try again.", "error");
    $('input[name="code"]').value = "";
    return;
  }

  // Close dialog and redirect
  $("#vdlg").close();
  location.href = "index.html";
});

// Resend verification code
let vAttempt = Number(sessionStorage.getItem("vAttempt")) || 0;
$("#resendCode").addEventListener("click", async () => {
  const email = $("#vdlg").dataset.email;

  const { data, error } = await supabase.auth.resend({
    email: email,
    type: "signup",
  });

  if (error) {
    showToast("Error resending code. Please try again later.", "error");
    return;
  }
  vAttempt++;
  sessionStorage.setItem("vAttempt", vAttempt);
  startCountdown();

  if (vAttempt >= 3) {
    showToast("Still not receiving the code? Try signing in instead.", "error");
    $("#vdlg").close();
    sessionStorage.setItem("vAttempt", 0);
    location.href = "landing.html#signin";
    return;
  }

  showToast(
    "Verification code resent. Check your email and spam folder.",
    "success",
  );
});

// Dialog Restrictions
$("#vdlg").addEventListener("cancel", (e) => {
  e.preventDefault();
});

$('input[name="code"]').addEventListener("input", (e) => {
  e.target.value = e.target.value.replace(/[^0-9]/g, "");
});

// Countdown Timer
let countdownInterval;

function startCountdown() {
  const button = $("#resendCode");

  clearInterval(countdownInterval);

  // Get saved expiry time, or create a new 60-second countdown
  let expiry = Number(sessionStorage.getItem("resendExpiry"));

  if (!expiry || expiry <= Date.now()) {
    expiry = Date.now() + 60000;
    sessionStorage.setItem("resendExpiry", expiry);
  }

  function updateCountdown() {
    const remaining = Math.ceil((expiry - Date.now()) / 1000);

    if (remaining <= 0) {
      clearInterval(countdownInterval);
      button.disabled = false;
      button.textContent = "Resend";
      sessionStorage.removeItem("resendExpiry");
      return;
    }

    button.disabled = true;
    button.textContent = `Resend (${remaining}s)`;
  }

  updateCountdown();
  countdownInterval = setInterval(updateCountdown, 1000);
}

// Show a toast message for a few seconds
let toastTimeout;

function showToast(message, type = "error") {
  const toast = $("#toast");

  clearTimeout(toastTimeout);

  $("#toast-message").textContent = message;

  toast.className = `toast ${type}`;

  // Trigger animation
  requestAnimationFrame(() => {
    toast.classList.add("show");
  });

  // Hide after 3 seconds
  toastTimeout = setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}
