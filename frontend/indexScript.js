import { supabase } from "./supabase.js";

/* ---- Global variables ---- */
let records;
let P;
let theme = localStorage.getItem("theme") || null;
let sortKey = "date";
let sortDirection = "desc";
let sortAutomationKey = "date";
let sortAutomationDirection = "asc";
const TODAY = new Date();
let countdownInterval;
let headerData;
let userData;
let walletData = [
  {
    id: "loading-wallet-1",
    name: "Wallet 1",
    purpose: "Personal",
    balance: 1000,
    currency: "MYR",
    color: "#FF5733",
  },
  {
    id: "loading-wallet-2",
    name: "Wallet 2",
    purpose: "Business",
    balance: 5000,
    currency: "USD",
    color: "#33FF57",
  },
  {
    id: "loading-wallet-3",
    name: "Wallet 3",
    purpose: "Savings",
    balance: 2000,
    currency: "SGD",
    color: "#3357FF",
  },
];
let transactionData = {
  transactions: [
    {
      alternate_wallet: null,
      amount: 1.5,
      category: "Food",
      currency: "MYR",
      date: "2026-12-02",
      description: "A&W",
      id: 614,
      transfer_group_id: null,
      wallet_id: "1c7d176c-5f68-48ba-87c4-7ccacb10f6b2",
      wallets: { name: "TNG" },
    },
    {
      alternate_wallet: null,
      amount: 4.65,
      category: "Shopping",
      currency: "MYR",
      date: "2026-12-02",
      description: "Car Wash Cloth",
      id: 613,
      transfer_group_id: null,
      wallet_id: "1c7d176c-5f68-48ba-87c4-7ccacb10f6b2",
      wallets: { name: "TNG" },
    },
    {
      alternate_wallet: null,
      amount: 12.0,
      category: "Food",
      currency: "MYR",
      date: "2026-12-03",
      description: "Lunch",
      id: 612,
      transfer_group_id: null,
      wallet_id: "1c7d176c-5f68-48ba-87c4-7ccacb10f6b2",
      wallets: { name: "TNG" },
    },
    {
      alternate_wallet: null,
      amount: 35.0,
      category: "Transportation",
      currency: "MYR",
      date: "2026-12-04",
      description: "Petrol",
      id: 611,
      transfer_group_id: null,
      wallet_id: "1c7d176c-5f68-48ba-87c4-7ccacb10f6b2",
      wallets: { name: "TNG" },
    },
    {
      alternate_wallet: null,
      amount: 8.9,
      category: "Food",
      currency: "MYR",
      date: "2026-12-05",
      description: "Coffee",
      id: 610,
      transfer_group_id: null,
      wallet_id: "1c7d176c-5f68-48ba-87c4-7ccacb10f6b2",
      wallets: { name: "TNG" },
    },
  ],
  total: 0,
};
let donutData = {
  categories: [
    ["Food", 245.5],
    ["Shopping", 189.9],
    ["Transportation", 120.0],
    ["Bills", 95.0],
    ["Entertainment", 68.5],
    ["Healthcare", 42.0],
  ],
  total: 0,
};
let dailyDonut = null;
let weeklyDonut = null;
let monthlyDonut = null;
let yearlyDonut = null;
let automationData = {
  automations: [
    {
      amount: 121,
      category: "Income",
      description: "w",
      id: 21,
      interval: "Daily",
      scheduled_date: "2026-12-25",
      status: "Active",
      user_id: "6dc6905e-1485-4133-a977-85833dea270d",
      value: 121,
      wallet_from: "09b10baa-7757-4836-9d08-fd9a46c4409e",
      wallet_to: null,
    },
    {
      amount: 2,
      category: "Food",
      description: "Groceries",
      id: 22,
      interval: "Monthly",
      scheduled_date: "2026-12-26",
      status: "Active",
      user_id: "6dc6905e-1485-4133-a977-85833dea270d",
      value: 2,
      wallet_from: "09b10baa-7757-4836-9d08-fd9a46c4409e",
      wallet_to: null,
    },
    {
      amount: 2,
      category: "Food",
      description: "Lunch",
      id: 20,
      interval: "Daily",
      scheduled_date: "2026-12-27",
      status: "Active",
      user_id: "6dc6905e-1485-4133-a977-85833dea270d",
      value: 2,
      wallet_from: "09b10baa-7757-4836-9d08-fd9a46c4409e",
      wallet_to: null,
    },
    {
      amount: 2,
      category: "Transportation",
      description: "Petrol",
      id: 18,
      interval: "Weekly",
      scheduled_date: "2026-12-28",
      status: "Active",
      user_id: "6dc6905e-1485-4133-a977-85833dea270d",
      value: 2,
      wallet_from: "09b10baa-7757-4836-9d08-fd9a46c4409e",
      wallet_to: null,
    },
    {
      amount: 2,
      category: "Shopping",
      description: "Online shopping",
      id: 19,
      interval: "Daily",
      scheduled_date: "2026-12-29",
      status: "Active",
      user_id: "6dc6905e-1485-4133-a977-85833dea270d",
      value: 2,
      wallet_from: "09b10baa-7757-4836-9d08-fd9a46c4409e",
      wallet_to: null,
    },
  ],
  total: 0,
};
let CAT = {
  temp: "#000000",
  data: "#000000",
};
let filteredData;
let toastTimeout;
let toastReplaceTimeout;
const main = $("#main");
const menu = $("#menu");
const tip = $("#tip");
let rates = { MYR: null, USD: null, SGD: null };
const FA = { off: "eye-slash", up: "arrow-up", down: "arrow-down" };

/* ---- Load Site ---- */
checkAuth();
if (theme) {
  document.documentElement.dataset.theme = theme;
}

if (
  !location.hash &&
  location.hash !== "wallets" &&
  location.hash !== "settings" &&
  location.hash !== "automations"
) {
  location.hash = "home";
}

reload();
loadPage();
window.addEventListener("hashchange", navigate);

/* ---- Helper functions ---- */
async function loadPage() {
  const page = window.location.hash.slice(1);

  $("#v-home").hidden = page !== "home";
  $("#v-wallets").hidden = page !== "wallets";
  $("#v-settings").hidden = page !== "settings";
  $("#v-automations").hidden = page !== "automations";

  startLoading($("#profile"));
  if (page === "home") {
    startLoading();
    renderWallets($("#home-wallets"), walletData);
    renderTransactionsTable($("#home-records"), walletData, CAT);
    renderTransactions($("tbody"), transactionData);
    renderDonut($("#home-donut"), donutData);
  } else if (page === "wallets") {
    startLoading();
    renderWallets($("#all-wallets"), walletData);
  } else if (page === "settings") {
    startLoading();
  } else if (page === "automations") {
    startLoading();
    renderAutomationTable();
    renderAutomations($("#all-automations tbody"), automationData);
  }
  try {
    userData = await fetchUserData();
    document.documentElement.dataset.theme = theme;
    rates = await fetchAllRates();
    headerData = await fetchHeaderData();
    walletData = await fetchWallet();
    donutData = await cacheDonut();
    transactionData = await fetchTransactions();
    automationData = await fetchAutomations();
    CAT = await fetchCAT();

    render();
  } finally {
    stopLoading($("#profile"));
    if (page === "home") {
      stopLoading();
    } else if (page === "wallets") {
      stopLoading();
    } else if (page === "settings") {
      stopLoading();
    } else if (page === "automations") {
      stopLoading();
    }
  }
}

function navigate() {
  const page = window.location.hash.slice(1);
  $("#v-home").hidden = page !== "home";
  $("#v-wallets").hidden = page !== "wallets";
  $("#v-settings").hidden = page !== "settings";
  $("#v-automations").hidden = page !== "automations";

  render();

  for (const a of $$(".nav[data-n]")) {
    a.classList.toggle("on", a.dataset.n === page);
  }
}

function render() {
  const page = window.location.hash.slice(1);
  if (page === "home") {
    renderProfile(userData);
    renderHeader(headerData);
    renderWallets($("#home-wallets"), walletData);
    renderDonut($("#home-donut"), donutData);
    renderTransactionsTable($("#home-records"), walletData, CAT);
    renderTransactions($("tbody"), transactionData);
  } else if (page === "wallets") {
    renderProfile(userData);
    renderWallets($("#all-wallets"), walletData);
  } else if (page === "settings") {
    renderProfile(userData);
    renderSettings();
  } else if (page === "automations") {
    renderProfile(userData);
    renderAutomationTable();
    renderAutomations($("#all-automations tbody"), automationData);
  }
}

// Windows reload
function reload() {
  $("#logo").onclick = function () {
    location.reload();
  };

  document.querySelectorAll(".nav").forEach((nav) => {
    nav.addEventListener("click", function (e) {
      if (this.classList.contains("on")) {
        e.preventDefault();
        location.reload();
      }
    });
  });
}

// Check if the user is authenticated and redirect to landing page if not
async function checkAuth() {
  if (sessionStorage.getItem("CheckedAuth") === "true") {
    return;
  }

  const {
    data: { session },
    error: sessionError,
  } = await supabase.auth.getSession();

  if (sessionError || !session?.access_token) {
    window.location.href = "landing.html";
    return;
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    window.location.href = "landing.html";
    return;
  }

  sessionStorage.setItem("CheckedAuth", "true");
}

// Find the FIRST element that matches a CSS selector (inside "root", or the whole page)
function $(s, r) {
  if (r === undefined) {
    r = document;
  }
  return r.querySelector(s);
}

// Find ALL elements that match a CSS selector and return them as a normal array
function $$(s, r) {
  if (r === undefined) {
    r = document;
  }
  return Array.from(r.querySelectorAll(s));
}

// Make a copy of a <template> from the HTML so we can fill it with data
function tpl(id) {
  const template = $("#" + id);
  return template.content.cloneNode(true);
}

function tplf(id) {
  const template = $("#" + id);
  return template.content.firstElementChild.cloneNode(true);
}

// Fill text into every element that has data-bind="key".
// "m" looks like { name: "Maybank", bal: "RM 100" }
function bind(root, m) {
  for (const k in m) {
    const elements = $$('[data-bind="' + k + '"]', root);
    for (const e of elements) {
      e.textContent = m[k];
    }
  }
}

// Swap the icon inside an element
function icon(el, n) {
  const s = $(".ic", el);
  if (s) {
    let faName = FA[n];
    if (!faName) {
      faName = n; // not in our list, so use the name as it is
    }
    s.innerHTML = '<i class="fa-solid fa-' + faName + '"></i>';
  }
}

// Random color generator
function randomColor() {
  return (
    "#" +
    Math.floor(Math.random() * 16777215)
      .toString(16)
      .padStart(6, "0")
  );
}

// Open a small menu next to a button, with a list of items. Each item is [label, function].
function openMenu(btn, items) {
  menu.innerHTML = "";
  for (const item of items) {
    const label = item[0];
    const fn = item[1];
    const b = document.createElement("button");
    b.textContent = label;
    b.onclick = fn;
    menu.appendChild(b);
  }

  const r = btn.getBoundingClientRect();
  menu.style.top = r.bottom + 4 + "px";
  menu.style.left = Math.min(r.right - 160, innerWidth - 176) + "px";
  menu.hidden = false;
}

function closeMenu() {
  menu.hidden = true;
}

// Format a number as money, e.g. fmt(5, "MYR") -> "RM 5.00"
function fmt(n, c) {
  if (c === undefined) {
    c = "MYR";
  }
  const formatter = new Intl.NumberFormat("en-MY", {
    style: "currency",
    currency: c,
  });
  return formatter.format(n);
}

// Format a date text like "2026-03-07" -> "7 Mar 2026"
function fd(s) {
  const date = new Date(s + "T00:00");
  return date.toLocaleDateString("en-MY", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function showToast(message, type = "error") {
  const toast = $("#toast");

  clearTimeout(toastTimeout);
  clearTimeout(toastReplaceTimeout);

  function display() {
    $("#toast-message").textContent = message;
    toast.className = `toast ${type}`;

    requestAnimationFrame(() => {
      toast.classList.add("show");
    });

    toastTimeout = setTimeout(() => {
      toast.classList.remove("show");
    }, 3000);
  }

  if (toast.classList.contains("show")) {
    toast.classList.remove("show");

    toastReplaceTimeout = setTimeout(display, 250);
  } else {
    display();
  }
}

// Countdown Timer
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

// Open Verification Modal
function verify(email, type) {
  sessionStorage.setItem("vAttempt", 0);

  $("#vdlg").dataset.type = type;
  $("#vdlg").dataset.email = email;
  $("#vdlg").showModal();
  startCountdown();
}

// Start loading for any container (whole section, card, or main view)
function startLoading(container = main) {
  if (container) {
    container.classList.add("loading");
    container.setAttribute("aria-busy", "true");
  }
}

// Stop loading for that container
function stopLoading(container = main) {
  if (container) {
    container.classList.remove("loading");
    container.removeAttribute("aria-busy");
  }
}

/* ---- Fetch and Render ---- */
// Others
async function fetchCAT() {
  const { data: catData, error } = await supabase
    .from("categories")
    .select("*");
  if (error) {
    console.error("Error fetching CAT colors:", error);
    return null;
  }

  return Object.fromEntries(catData.map((cat) => [cat.category, cat.color]));
}

// Fetch exchange rate from Frankfurter API
async function fetchExchangeRate(from, to) {
  const response = await fetch(
    `https://api.frankfurter.dev/v2/rate/${from}/${to}`,
  );

  if (!response.ok) {
    throw new Error("Failed to fetch exchange rate.");
  }

  const data = await response.json();

  return data.rate;
}

async function fetchAllRates() {
  if (userData) {
    const base = userData.currency;

    for (const cur of Object.keys(rates)) {
      if (cur === base) {
        rates[cur] = 1;
      } else {
        const response = await fetch(
          `https://api.frankfurter.dev/v2/rate/${cur}/${base}`,
        );

        if (!response.ok) {
          throw new Error(`Failed to fetch ${cur} exchange rate.`);
        }

        const quote = await response.json();
        rates[cur] = quote.rate;
      }
    }
    return rates;
  }
}

// User
async function fetchUserData() {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    console.error(authError);
    return null;
  }

  const { data: userdata, error } = await supabase
    .from("users")
    .select("*")
    .eq("user_id", user.id)
    .single();

  if (error) {
    console.error("Error fetching user data:", error);
    return null;
  }

  theme = userdata.theme || "dark";
  localStorage.setItem("theme", theme);

  P = userdata.period || 30;
  records = userdata.limit || 100;

  return {
    id: user.id,
    name: user.user_metadata?.display_name,
    email: user.email,
    profile_picture: userdata.profile_picture,
    currency: userdata.currency,
  };
}

function renderProfile(userData) {
  const nameParts = userData.name?.trim().split(/\s+/) || [];

  $("#profile-avatar").textContent =
    nameParts.length > 1
      ? nameParts[0][0] + nameParts[1][0]
      : nameParts[0]?.[0] || "?";
  $("#profile-name").textContent = userData.name;
  $("#profile-cur").textContent = userData.currency;
}

// Header
async function fetchHeaderData() {
  const date = new Date();
  const pastMonth = new Date(date.setDate(date.getDate() - 30))
    .toISOString()
    .split("T")[0];

  const { data: headerData, error: rpcError } = await supabase.rpc(
    "get_historical_total",
    {
      selected_date: pastMonth,
      myr_rate: rates.MYR,
      usd_rate: rates.USD,
      sgd_rate: rates.SGD,
    },
  );
  if (rpcError) {
    console.error("Error fetching user data:", rpcError);
    return null;
  }

  return headerData[0];
}

function renderHeader(headerData) {
  let d = headerData.current_total - headerData.historical_total;
  const prev = headerData.historical_total;
  let pc = 0;
  if (prev) {
    pc = (d / Math.abs(prev)) * 100;
  }
  const up = d >= 0;

  let sign = "−";
  if (up) {
    sign = "+";
  }
  const changeText =
    sign + fmt(Math.abs(d)) + " (" + Math.abs(pc).toFixed(2) + "%)";

  const c = $("#home-chg");
  if (up) {
    c.className = "chg g";
    icon(c, "up");
  } else {
    c.className = "chg r";
    icon(c, "down");
  }

  bind($("#v-home"), {
    today: TODAY.toLocaleDateString("en-MY", {
      weekday: "long",
      day: "numeric",
      month: "long",
    }),
    balance: fmt(headerData.current_total, userData.currency),
    chg: changeText,
  });
}

// Wallet
async function fetchWallet() {
  const { data: wallets, error } = await supabase
    .from("wallets")
    .select("*")
    .order("pin", { ascending: false })
    .order("last_used", { ascending: false });

  if (error) {
    console.error("Error fetching wallets:", error);
    return [];
  }

  return wallets;
}

function renderWallets(host, wallets) {
  host.innerHTML = "";

  if (host === $("#all-wallets")) {
    const count = wallets?.length || 0;
    $("[data-bind='wcount']").textContent =
      count + (count === 1 ? " wallet" : " wallets");
  }

  if (!wallets?.length) {
    host.appendChild(tpl("t-wallet-empty"));
    return;
  }

  const isMobile = window.matchMedia("(max-width: 1099px)").matches;
  let displayedWallets = wallets;
  if (isMobile && host === $("#home-wallets")) {
    displayedWallets = wallets.slice(0, 3);
  }

  for (const w of displayedWallets) {
    const c = tpl("t-wallet");
    bind(c, {
      name: w.name,
      purpose: w.purpose,
      bal: fmt(w.balance, w.currency),
      cur: w.currency,
    });

    if (w.pin) {
      const element = $("[data-bind='name']", c);
      const pin = document.createElement("i");

      pin.className = "fa-solid fa-thumbtack";
      pin.style.marginLeft = "6px";

      element.appendChild(pin);
    }

    if (host === $("#home-wallets")) {
      $(".st", c).href = "wallet.html?id=" + w.id + "&from=home";
    } else if (host === $("#all-wallets")) {
      $(".st", c).href = "wallet.html?id=" + w.id + "&from=wallets";
    }
    $(".st", c).setAttribute("aria-label", "Open " + w.name);
    $(".wi", c).style.cssText = "background:" + w.color + "22;color:" + w.color;

    // The three-dot button opens a small menu
    $(".kb", c).onclick = function (e) {
      e.stopPropagation(); // don't let the page-wide click handler close the menu
      openMenu(e.currentTarget, [
        [
          "Edit wallet",
          function () {
            editW(w.id);
          },
        ],
        [
          "Delete wallet",
          function () {
            deleteW(w.id);
          },
        ],
      ]);
    };
    host.appendChild(c);
  }

  document.onclick = function (e) {
    if (!e.target.closest("#menu")) {
      closeMenu();
    }
  };
}

// Transactions
function renderTransactionsTable(host, w, cat) {
  host.innerHTML = "";
  const table = tpl("t-records");
  const walletNames = w;
  const categoriesName = Object.keys(cat);

  if (sortKey === "date" && sortDirection === "desc") {
    $("th button[data-k='date']", table).innerHTML =
      'Date <i class="fa-solid fa-arrow-down"></i>';
  } else if (sortKey === "date" && sortDirection === "asc") {
    $("th button[data-k='date']", table).innerHTML =
      'Date <i class="fa-solid fa-arrow-up"></i>';
  }
  host.appendChild(table);

  const walletOption = $("select[data-f='w']", host);
  const categoryOption = $("select[data-f='c']", host);

  const wallets = new Set();
  const categories = new Set();

  // Collect unique wallets and categories
  for (const wallet of walletNames) {
    if (wallet.name) wallets.add(wallet.name);
  }

  for (const category of categoriesName) {
    if (category) categories.add(category);
  }

  // Add unique wallet options
  for (const wallet of wallets) {
    walletOption.add(new Option(wallet, wallet));
  }

  for (const category of categories) {
    categoryOption.add(new Option(category, category));
  }

  // Listen to the sort button
  for (const button of $$("th button", host)) {
    button.onclick = function () {
      const key = button.dataset.k;

      // Determine sorting direction
      if (sortKey === key) {
        sortDirection = sortDirection === "asc" ? "desc" : "asc";
      } else {
        sortKey = key;
        sortDirection = "desc";
      }

      // Update button appearance
      for (const b of $$("th button", host)) {
        b.classList.remove("on");

        const label = b.dataset.k === "date" ? "Date" : "Amount";
        b.textContent = label;
      }

      button.classList.add("on");

      const arrow = sortDirection === "asc" ? "up" : "down";
      const label = key === "date" ? "Date" : "Amount";

      button.innerHTML = `${label} <i class="fa-solid fa-arrow-${arrow}"></i>`;

      // Sort and render
      const sortedData = sortTransactions(
        transactionData.transactions,
        sortKey,
        sortDirection,
      );

      renderTransactions($("tbody", host), {
        transactions: sortedData,
        total: transactionData.total,
      });
    };
  }
  // Show more records
  host.onclick = async function (e) {
    const more = e.target.closest("[data-act='more']");
    if (more) {
      records += 100;
      startLoading($("#home-records"));
      $('[data-f="q"]', host).value = "";
      $('[data-f="w"]', host).value = "";
      $('[data-f="t"]', host).value = "";
      $('[data-f="c"]', host).value = "";
      $('[data-f="from"]', host).value = "";
      $('[data-f="to"]', host).value = "";
      transactionData = await fetchTransactions();
      renderTransactions($("tbody"), transactionData);
      stopLoading($("#home-records"));
    }
  };

  // Filter records
  const filters = {
    q: "",
    wallet: "",
    type: "",
    category: "",
    startDate: "",
    endDate: "",
  };

  let filterTimeout;
  let latestFilterId = 0;

  host.oninput = function (e) {
    const element = e.target.dataset.f;
    if (!element) return;

    clearTimeout(filterTimeout);

    latestFilterId++;
    const currentFilterId = latestFilterId;

    filterTimeout = setTimeout(
      async function () {
        if (element === "q") {
          filters.q = e.target.value.toLowerCase().trim();
        } else if (element === "w") {
          filters.wallet = e.target.value;
        } else if (element === "t") {
          filters.type = e.target.value;
        } else if (element === "c") {
          filters.category = e.target.value;
        } else if (element === "from") {
          filters.startDate = e.target.value;
        } else if (element === "to") {
          filters.endDate = e.target.value;
        }

        const ori = Object.values(filters).every((value) => !value);
        if (ori) {
          renderTransactions($("tbody"), transactionData);
          return;
        }

        startLoading($("#home-records"));
        filteredData = await fetchFilterRecords(
          filters.q,
          filters.wallet,
          filters.type,
          filters.category,
          filters.startDate,
          filters.endDate,
        );

        if (filteredData && currentFilterId === latestFilterId) {
          renderTransactions($("tbody"), filteredData);
        }
        stopLoading($("#home-records"));
      },
      element === "q" ? 1000 : 0,
    );
  };
}

function sortTransactions(data, key, direction) {
  data.sort((a, b) => {
    let result = 0;

    if (key === "date") {
      result = new Date(a.date) - new Date(b.date);
    } else if (key === "amount") {
      result = a.amount - b.amount;
    }

    if (direction === "desc") {
      result = -result;
    }

    return result;
  });
  return data;
}

async function fetchTransactions() {
  const { data: tx, error: txError } = await supabase
    .from("transactions")
    .select(
      `
    *,
    wallets (
      name
    )
  `,
    )
    .order("date", { ascending: false })
    .order("id", { ascending: false })
    .limit(records);

  if (txError) {
    console.error("Error fetching transactions:", txError);
    return [];
  }

  const { data: txCount, error } = await supabase.rpc("get_transaction_count");

  if (error) {
    console.error("Error fetching transaction count:", error);
    return 0;
  }

  return { transactions: tx, total: txCount };
}

function renderTransactions(host, tx) {
  host.innerHTML = "";
  const data = tx.transactions;
  const count = data.length;

  if (!data || data.length === 0) {
    host.appendChild(tpl("t-empty"));
  }

  for (const t of data) {
    const r = tplf("t-row");

    const inc = t.category === "Income";
    const transfer =
      t.category === "Transfer In" || t.category === "Transfer Out";
    const exp =
      t.category !== "Income" &&
      t.category !== "Transfer In" &&
      t.category !== "Transfer Out";

    const ty = $(".ty", r);

    let sign = "−";
    let typeText = "Expense";
    if (inc) {
      sign = "+";
      typeText = "Income";
    } else if (transfer) {
      sign = "~";
      typeText = "Transfer";
    }

    let alternateWallet;
    if (t.alternate_wallet) {
      for (const wallet of walletData) {
        if (wallet.id === t.alternate_wallet) {
          alternateWallet = wallet.name;

          break;
        }
      }
    }
    let finalAlternateWallet;
    let desc;
    if (t.alternate_wallet === "" || t.alternate_wallet === null) {
      finalAlternateWallet = "";
      desc = t.description;
    } else if (t.category === "Transfer Out") {
      finalAlternateWallet = `&nbsp;<i class="fa-solid fa-arrow-right"></i> ${alternateWallet}`;
      desc = "Transfer to " + alternateWallet;
    } else if (t.category === "Transfer In") {
      finalAlternateWallet = `&nbsp;<i class="fa-solid fa-arrow-left"></i> ${alternateWallet}`;
      desc = "Transfer from " + alternateWallet;
    }
    $("[data-bind='recipient']", r).innerHTML = finalAlternateWallet;
    $("#asRecipient", r).innerHTML = finalAlternateWallet;
    $("#asWallet", r).innerHTML = t.wallets.name;
    $("[data-bind='desc']", r).innerHTML = desc;

    bind(r, {
      id: t.id,
      tid: t.transaction_id,
      date: fd(t.date),
      cat: t.category,
      wallet: t.wallets.name,
      type: typeText,
      amt: sign + " " + fmt(t.amount, "MYR"),
    });

    $(".n", r).classList.toggle("g", inc);
    $(".n", r).classList.toggle("r", exp);
    $(".n", r).classList.toggle("y", transfer);

    $(".dot", r).style.background = CAT[t.category];

    if (inc) {
      ty.classList.add("i");
      icon(ty, "up");
    } else if (transfer) {
      ty.classList.add("t");
      icon(ty, "arrow-right-arrow-left");
    } else {
      ty.classList.add("e");
      icon(ty, "down");
    }

    r.onclick = function () {
      editTransaction(t.id);
    };

    host.appendChild(r);
  }

  // Update the record count
  let shownText = "";
  shownText = "Showing " + count + " of " + tx.total;

  bind($("#home-records"), {
    count: count + " records",
    shown: shownText,
  });
}

async function fetchFilterRecords(
  des,
  wallet,
  type,
  category,
  startDate,
  endDate,
) {
  let query = supabase.from("transactions").select(`
    *,
    wallets!inner (
      name
    )
  `);

  // Filter by transaction description
  if (des) {
    query = query.ilike("description", `%${des}%`);
  }

  // Filter by wallet name
  if (wallet) {
    query = query.eq("wallets.name", wallet);
  }

  // Filter by transaction type
  if (type === "Income") {
    query = query.eq("category", "Income");
  } else if (type === "Expense") {
    query = query.not(
      "category",
      "in",
      '("Income","Transfer In","Transfer Out")',
    );
  } else if (type === "Transfer") {
    query = query.in("category", ["Transfer In", "Transfer Out"]);
  }

  // Filter by specific category
  if (category) {
    query = query.eq("category", category);
  }

  // Filter by date range
  if (startDate) {
    query = query.gte("date", startDate);
  }

  if (endDate) {
    query = query.lte("date", endDate);
  }

  // Execute query
  const { data, error } = await query
    .order("date", { ascending: false })
    .order("id", { ascending: false });

  if (error) {
    console.error("Error fetching filtered records:", error);
    return null;
  }

  let count;
  if (transactionData) {
    count = transactionData.total;
  }

  return { transactions: data, total: count };
}

// Donut
function clearDonutCache() {
  dailyDonut = null;
  weeklyDonut = null;
  monthlyDonut = null;
  yearlyDonut = null;
}

async function cacheDonut() {
  if (P === 1) {
    if (dailyDonut === null) {
      dailyDonut = await fetchDonutData(P);
    }
    donutData = dailyDonut;
  } else if (P === 7) {
    if (weeklyDonut === null) {
      weeklyDonut = await fetchDonutData(P);
    }
    donutData = weeklyDonut;
  } else if (P === 30) {
    if (monthlyDonut === null) {
      monthlyDonut = await fetchDonutData(P);
    }
    donutData = monthlyDonut;
  } else if (P === 365) {
    if (yearlyDonut === null) {
      yearlyDonut = await fetchDonutData(P);
    }
    donutData = yearlyDonut;
  }
  return donutData;
}

async function fetchDonutData(days) {
  const date = new Date();

  let result;

  if (days === 1) {
    const today = date.toISOString().split("T")[0];

    result = await supabase.rpc("get_daily_summary", {
      selected_date: today,
      myr_rate: rates.MYR,
      usd_rate: rates.USD,
      sgd_rate: rates.SGD,
    });
  } else if (days === 7) {
    const daysSinceMonday = (date.getDay() + 6) % 7;

    const initial = new Date(date);
    initial.setDate(date.getDate() - daysSinceMonday);

    const end = new Date(initial);
    end.setDate(initial.getDate() + 7);

    const initialDate = initial.toISOString().split("T")[0];
    const endDate = end.toISOString().split("T")[0];

    result = await supabase.rpc("get_weekly_summary", {
      initial_date: initialDate,
      end_date: endDate,
      myr_rate: rates.MYR,
      usd_rate: rates.USD,
      sgd_rate: rates.SGD,
    });
  } else if (days === 30) {
    const month = date.getMonth() + 1;
    const year = date.getFullYear();

    result = await supabase.rpc("get_monthly_summary", {
      selected_month: month,
      selected_year: year,
      myr_rate: rates.MYR,
      usd_rate: rates.USD,
      sgd_rate: rates.SGD,
    });
  } else if (days === 365) {
    const year = date.getFullYear();

    result = await supabase.rpc("get_yearly_summary", {
      selected_year: year,
      myr_rate: rates.MYR,
      usd_rate: rates.USD,
      sgd_rate: rates.SGD,
    });
  } else {
    console.error("Invalid summary period:", days);
    return { categories: [], total: 0 };
  }

  const { data, error } = result;

  if (error) {
    console.error("Error fetching donut data:", error);
    return { categories: [], total: 0 };
  }

  return data;
}

function renderDonut(host, donutData) {
  host.innerHTML = "";

  const LBL = {
    1: "Today",
    7: "Last 7 days",
    30: "Last 30 days",
    365: "Last 12 months",
  };

  const donut = tpl("t-donut");
  host.appendChild(donut);

  // Highlight the selected period button
  for (const b of $$(".seg button", host)) {
    b.classList.toggle("on", Number(b.dataset.d) === P);
  }

  const dw = $(".dnw", host);
  const svg = $("svg", dw);
  const lg = $(".lg", host);
  const none = $("[data-nodata]", host);
  const e = donutData.categories;
  const T = donutData.total;

  //Display the Total Expense and Period
  bind(host, { period: LBL[P], spent: fmt(T) });

  const C = 2 * Math.PI * 88;

  let cum = 0; // how much of the circle is already used

  // Draw the circle background and one circle per category
  let svgHtml = '<circle cx="120" cy="120" r="88" stroke="var(--s2)"/>';
  for (let i = 0; i < e.length; i++) {
    const c = e[i][0];
    const v = e[i][1];
    const L = (v / T) * C;
    const dash = Math.max(L - 2, 0.5);
    svgHtml +=
      '<circle data-i="' +
      i +
      '" cx="120" cy="120" r="88" stroke="' +
      CAT[c] +
      '" stroke-dasharray="' +
      dash +
      " " +
      C +
      '" stroke-dashoffset="' +
      -cum +
      '"/>';
    cum = cum + L;
  }
  svg.innerHTML = svgHtml;

  // Draw the legend
  lg.innerHTML = "";
  if (e.length === 0) {
    none.hidden = false;
  } else {
    none.hidden = true;
  }
  for (let i = 0; i < e.length; i++) {
    const c = e[i][0];
    const v = e[i][1];
    const r = tpl("t-leg");
    $("div", r).dataset.i = i;
    $("i", r).style.background = CAT[c];
    bind(r, {
      name: c,
      amt: fmt(v),
      pct: ((v / T) * 100).toFixed(1) + "%",
    });
    lg.appendChild(r);
  }

  // Highlight slice number i (or nothing if i is null)
  function hl(i) {
    const somethingIsHovered = i !== null;
    dw.classList.toggle("hv", somethingIsHovered);
    for (const c of $$("circle[data-i]", dw)) {
      c.classList.toggle("hi", Number(c.dataset.i) === i);
    }
    for (const d of $$(".lg div", host)) {
      d.classList.toggle("hi", Number(d.dataset.i) === i);
    }
  }

  // Show the tooltip next to the mouse
  function showTip(e, name, val) {
    $("#tn").textContent = name;
    $("#tv").textContent = val;
    tip.hidden = false;
    tip.style.left = Math.min(e.clientX + 14, innerWidth - 170) + "px";
    tip.style.top = e.clientY + 14 + "px";
  }

  // Hover effects for both the circles and the legend rows
  for (const el of $$("[data-i]", host)) {
    el.onmouseenter = function () {
      hl(Number(el.dataset.i));
    };
    el.onmouseleave = function () {
      hl(null);
      tip.hidden = true;
    };
    if (el.tagName === "circle") {
      el.onmousemove = function (ev) {
        const entry = e[Number(el.dataset.i)];
        const c = entry[0];
        const v = entry[1];
        const percent = ((v / T) * 100).toFixed(1);
        showTip(ev, c, fmt(v) + " · " + percent + "%");
      };
    }
  }

  // Clicking a period button (Today / 7 days / ...)
  host.onclick = async function (e) {
    const b = e.target.closest(".seg button");
    if (b) {
      P = Number(b.dataset.d);
      donutData = await cacheDonut();
      renderDonut(host, donutData);
    }
  };
}

// Automations
function renderAutomationTable() {
  if (sortAutomationKey === "date" && sortAutomationDirection === "desc") {
    $("th button[data-k='date']", $("#all-automations")).innerHTML =
      'Scheduled Date <i class="fa-solid fa-arrow-down"></i>';
  } else if (
    sortAutomationKey === "date" &&
    sortAutomationDirection === "asc"
  ) {
    $("th button[data-k='date']", $("#all-automations")).innerHTML =
      'Scheduled Date <i class="fa-solid fa-arrow-up"></i>';
  }

  // Listen to the sort button
  for (const button of $$("th button", $("#all-automations"))) {
    button.onclick = function () {
      const key = button.dataset.k;

      // Determine sorting direction
      if (sortAutomationKey === key) {
        sortAutomationDirection =
          sortAutomationDirection === "asc" ? "desc" : "asc";
      } else {
        sortAutomationKey = key;
        sortAutomationDirection = "asc";
      }

      // Update button appearance
      for (const b of $$("th button", $("#all-automations"))) {
        b.classList.remove("on");

        const label = b.dataset.k === "date" ? "Scheduled Date" : "Amount";
        b.textContent = label;
      }

      button.classList.add("on");

      const arrow = sortAutomationDirection === "asc" ? "up" : "down";
      const label = key === "date" ? "Scheduled Date" : "Amount";

      button.innerHTML = `${label} <i class="fa-solid fa-arrow-${arrow}"></i>`;

      // Sort and render
      const sortedData = sortTransactions(
        automationData.automations,
        sortAutomationKey,
        sortAutomationDirection,
      );

      renderAutomations($("#all-automations tbody"), {
        automations: sortedData,
        total: automationData.total,
      });
    };
  }
}

async function fetchAutomations() {
  const { data: automations, error } = await supabase
    .from("automation")
    .select("*")
    .order("scheduled_date", { ascending: true })
    .order("id", { ascending: false });
  if (error) {
    console.error("Error fetching automations:", error);
    return;
  }

  const { data: automationCount, error: countError } = await supabase.rpc(
    "get_automation_count",
  );
  if (countError) {
    console.error("Error fetching automation count:", countError);
    return;
  }

  return { automations: automations, total: automationCount };
}
function renderAutomations(host, automationData) {
  host.innerHTML = "";
  const data = automationData.automations;
  const count = data.length;
  let active = 0;

  if (!data || data.length === 0) {
    host.appendChild(tpl("t-empty-automation"));
    return;
  }

  for (const t of data) {
    const r = tplf("t-row-automation");
    const inc = t.category === "Income";
    const transfer =
      t.category === "Transfer In" || t.category === "Transfer Out";
    const exp =
      t.category !== "Income" &&
      t.category !== "Transfer In" &&
      t.category !== "Transfer Out";

    const ty = $(".ty", r);

    let sign = "−";
    let typeText = "Expense";
    if (inc) {
      sign = "+";
      typeText = "Income";
    } else if (transfer) {
      sign = "~";
      typeText = "Transfer";
    }

    let interval;
    if (t.interval === "Daily") {
      if (t.value > 1) {
        interval = "Every " + t.value + " Days";
      } else {
        interval = "Daily";
      }
    } else if (t.interval === "Weekly") {
      if (t.value > 1) {
        interval = "Every " + t.value + " Weeks";
      } else {
        interval = "Weekly";
      }
    } else if (t.interval === "Monthly") {
      if (t.value > 1) {
        interval = "Every " + t.value + " Months";
      } else {
        interval = "Monthly";
      }
    } else if (t.interval === "Yearly") {
      if (t.value > 1) {
        interval = "Every " + t.value + " Years";
      } else {
        interval = "Yearly";
      }
    }

    let recipientWallet;
    if (t.wallet_to === "" || t.wallet_to === null) {
      recipientWallet = "";
    } else {
      let name;
      for (const wallet of walletData) {
        if (wallet.id === t.wallet_to) {
          name = wallet.name;
          break;
        }
      }
      recipientWallet = `&nbsp;<i class="fa-solid fa-arrow-right"></i> ${name}`;
    }
    $("[data-bind='recipient']", r).innerHTML = recipientWallet;
    $("#asRecipient", r).innerHTML = recipientWallet;

    let statusIcon = "";
    if (t.status === "Paused") {
      statusIcon = `<i class="fa-solid fa-circle-play"></i>`;
    } else if (t.status === "Active") {
      statusIcon = `<i class="fa-solid fa-circle-pause"></i>`;
    }

    $("[data-bind='status']", r).innerHTML = statusIcon;

    for (const wallet of walletData) {
      if (wallet.id === t.wallet_from) {
        $("[data-bind='wallet']", r).innerHTML = wallet.name;
        $("#asWallet", r).innerHTML = wallet.name;
        break;
      }
    }

    bind(r, {
      id: t.id,
      date: fd(t.scheduled_date),
      desc: t.description,
      cat: t.category,
      type: typeText,
      amt: sign + " " + fmt(t.amount, "MYR"),
      interval: interval,
    });

    $("td.n", r).classList.toggle("g", inc);
    $("td.n", r).classList.toggle("r", exp);
    $("td.n", r).classList.toggle("y", transfer);

    $(".dot", r).style.background = CAT[t.category];

    if (inc) {
      ty.classList.add("i");
      icon(ty, "up");
    } else if (transfer) {
      ty.classList.add("t");
      icon(ty, "arrow-right-arrow-left");
    } else {
      ty.classList.add("e");
      icon(ty, "down");
    }

    r.onclick = function () {
      editAutomation(t.id);
    };

    // Add click event for status toggle
    $("[data-bind='status']", r).onclick = async function (e) {
      e.stopPropagation();
      let newStatus;
      for (const automation of automationData.automations) {
        if (automation.id === t.id) {
          newStatus = automation.status === "Active" ? "Paused" : "Active";
          automation.status = newStatus;
          const { error } = await supabase
            .from("automation")
            .update({ status: newStatus })
            .eq("id", automation.id);
          showToast(
            `"${automation.description}" automation ${newStatus === "Active" ? "resumed" : "paused"}.`,
            "success",
          );
          break;
        }
      }
      renderAutomations($("#all-automations tbody"), automationData);
    };

    if (t.status === "Active") {
      active += 1;
    }
    host.appendChild(r);
  }

  // Update the record count
  let shownText = "";
  if (data.length > 0) {
    shownText = "Showing " + count + " of " + automationData.total;
  }

  bind($("#all-automations"), {
    count: count + " records",
    shown: shownText,
  });

  $("[data-bind='active']").textContent = active + " active automations";
}

// Settings
function renderSettings() {
  const b = $("#th");
  if (theme === "dark") {
    icon(b, "sun");
    $("span:not(.ic)", b).textContent = "Light Mode";
  } else {
    icon(b, "moon");
    $("span:not(.ic)", b).textContent = "Dark Mode";
  }

  $("[data-bind='currency']").value = userData.currency;
  $("[data-bind='limit']").value = records;
  $("[data-bind='period']").value = P;

  const nameParts = userData.name?.trim().split(/\s+/) || [];

  $("#settings-avatar").textContent =
    nameParts.length > 1
      ? nameParts[0][0] + nameParts[1][0]
      : nameParts[0]?.[0] || "?";
  $("#settings-name").textContent = userData.name;
  $("#settings-email").textContent = userData.email;
  $("[data-bind='display-name']").value = userData.name;
  $("[data-bind='email']").value = userData.email;
  $("[data-bind='password']").value = "";
}

/* ---- Project Features ---- */
// Create Wallet Dialog
function createW() {
  // Color Picker Synchronization
  const hexInput = $("#ccolorHex");
  const colorInput = $("#ccolorPicker");
  const dlg = $("#cdlg");

  const color = randomColor();
  hexInput.value = color;
  colorInput.value = color;

  colorInput.oninput = function () {
    hexInput.value = colorInput.value;
  };

  hexInput.oninput = function () {
    if (!hexInput.value.startsWith("#")) {
      colorInput.value = "#" + hexInput.value;
    } else {
      colorInput.value = hexInput.value;
    }
  };

  $("#cwf").onsubmit = async function (e) {
    e.preventDefault();
    const name = $("#cwf input[name='name']").value.trim();
    const purpose = $("#cwf input[name='purpose']").value.trim();
    const colorHex = $("#ccolorHex").value;
    const cur = $("#cwf select[name='cur']").value;
    const amt = parseFloat($("#cwf input[name='bal']").value) || 0;

    if (!name || !purpose || !colorHex || !cur) {
      showToast("Please fill in all required fields.", "error");
      return;
    }

    if (
      walletData.some(
        (wallet) => wallet.name.toLowerCase() === name.toLowerCase(),
      )
    ) {
      showToast(
        "Wallet name already exists. Please choose a different name.",
        "error",
      );
      return;
    }

    if (/^#[0-9A-Fa-f]{6}$/.test(colorHex) === false) {
      showToast(
        "Invalid color hex code. Please enter a valid hex code.",
        "error",
      );
      return;
    }

    if (amt < 0) {
      showToast("Balance cannot be negative.", "error");
      return;
    }

    const date = new Date().toISOString();
    const { error } = await supabase.from("wallets").insert({
      name: name,
      balance: amt,
      last_used: date,
      pin: false,
      purpose: purpose,
      currency: cur,
      color: colorHex,
    });

    if (error) {
      showToast("Failed to create wallet. Please try again.", "error");
      return;
    }

    $("#cwf").reset();
    $("#cdlg").close();
    if (location.hash === "#home") {
      startLoading($("#home-wallets"));
      walletData = await fetchWallet();
      renderWallets($("#home-wallets"), walletData);
      stopLoading($("#home-wallets"));
    } else if (location.hash === "#wallets") {
      startLoading($("#all-wallets"));
      walletData = await fetchWallet();
      renderWallets($("#all-wallets"), walletData);
      stopLoading($("#all-wallets"));
    }
    showToast("Wallet created successfully.", "success");
  };

  dlg.showModal();
}

// Edit Wallet Dialog
function editW(walletId) {
  const dlg = $("#edlg");
  let w;
  for (w of walletData) {
    if (w.id === walletId) {
      $("#ewf input[name='name']").value = w.name;
      $("#ewf input[name='purpose']").value = w.purpose;
      $("#ewf input[name='colorHex']").value = w.color;
      $("#ewf input[name='colorPicker']").value = w.color;
      $("#ewf select[name='cur']").value = w.currency;
      break;
    }
  }

  // Color Picker Synchronization
  const ehexInput = $("#ecolorHex");
  const ecolorInput = $("#ecolorPicker");

  ecolorInput.oninput = function () {
    ehexInput.value = ecolorInput.value;
  };

  ehexInput.oninput = function () {
    if (!ehexInput.value.startsWith("#")) {
      ecolorInput.value = "#" + ehexInput.value;
    } else {
      ecolorInput.value = ehexInput.value;
    }
  };

  $("#ewf").onsubmit = async function (e) {
    e.preventDefault();
    const name = $("#ewf input[name='name']").value.trim();
    const purpose = $("#ewf input[name='purpose']").value.trim();
    const colorHex = $("#ecolorHex").value;
    const cur = $("#ewf select[name='cur']").value;

    if (!name || !purpose || !colorHex || !cur) {
      showToast("Please fill in all required fields.", "error");
      return;
    }

    if (
      name === w.name &&
      purpose === w.purpose &&
      colorHex === w.color &&
      cur === w.currency
    ) {
      $("#ewf").reset();
      $("#edlg").close();
      showToast("No changes made to the wallet.", "success");
      return;
    }

    if (
      walletData.some(
        (wallet) => wallet.name.toLowerCase() === name.toLowerCase(),
      )
    ) {
      showToast(
        "Wallet name already exists. Please choose a different name.",
        "error",
      );
      return;
    }

    if (/^#[0-9A-Fa-f]{6}$/.test(colorHex) === false) {
      showToast(
        "Invalid color hex code. Please enter a valid hex code.",
        "error",
      );
      return;
    }

    const date = new Date().toISOString();
    const { error } = await supabase
      .from("wallets")
      .update({
        name: name,
        purpose: purpose,
        currency: cur,
        last_used: date,
        color: colorHex,
      })
      .eq("id", walletId);

    if (error) {
      showToast("Failed to update wallet. Please try again.", "error");
      return;
    }

    if (w.currency !== cur) {
      const exchangeRate = await fetchExchangeRate(w.currency, cur);
      const { data, error } = await supabase.rpc("change_wallet_currency", {
        p_wallet_id: walletId,
        p_currency: cur,
        p_rate: exchangeRate,
      });
      if (error) {
        showToast("Failed to update wallet currency.", "error");
        return;
      }
    }

    $("#ewf").reset();
    $("#edlg").close();
    if (location.hash === "#home") {
      startLoading($("#home-wallets"));
      startLoading($("#home-records"));
      transactionData = await fetchTransactions();
      walletData = await fetchWallet();
      renderTransactions($("tbody"), transactionData);
      renderWallets($("#home-wallets"), walletData);
      stopLoading($("#home-wallets"));
      stopLoading($("#home-records"));
    } else if (location.hash === "#wallets") {
      startLoading();
      walletData = await fetchWallet();
      renderWallets($("#all-wallets"), walletData);
      stopLoading();
    }
    showToast("Wallet updated successfully.", "success");
  };
  dlg.showModal();
}

// Delete Wallet Dialog
function deleteW(walletId) {
  const dlg = $("#dldlg");
  for (const w of walletData) {
    if (w.id === walletId) {
      $("#dlt").textContent = `Delete "${w.name}" wallet?`;
      $("#dd").textContent =
        "This " +
        w.purpose +
        " wallet has a balance of " +
        fmt(w.balance) +
        ".";
      break;
    }
  }

  $("#dlwf").onsubmit = async function (e) {
    e.preventDefault();
    const { error } = await supabase
      .from("wallets")
      .delete()
      .eq("id", walletId);
    if (error) {
      showToast("Failed to delete wallet. Please try again.", "error");
      return;
    }

    dlg.close();

    if (location.hash === "#home") {
      startLoading();
      headerData = await fetchHeaderData();
      walletData = await fetchWallet();
      clearDonutCache();
      donutData = await cacheDonut();
      transactionData = await fetchTransactions();
      renderHeader(headerData);
      renderWallets($("#home-wallets"), walletData);
      renderTransactions($("tbody"), transactionData);
      renderDonut($("#home-donut"), donutData);
      stopLoading();
    } else if (location.hash === "#wallets") {
      startLoading();
      headerData = await fetchHeaderData();
      walletData = await fetchWallet();
      clearDonutCache();
      donutData = await cacheDonut();
      transactionData = await fetchTransactions();
      renderWallets($("#all-wallets"), walletData);
      stopLoading();
    }
    showToast("Wallet deleted successfully.", "success");
  };
  dlg.showModal();
}

// Edit Transaction Dialog
function editTransaction(transactionId) {
  const transaction = transactionData.transactions.find(
    (t) => t.id === transactionId,
  );
  if (!transaction) {
    console.error("Transaction not found");
    return;
  }

  const dlg = $("#etdlg");
  $("#etf select[name='cat']").innerHTML = "";
  if (transaction.category === "Income") {
    $("#etf select[name='cat']").add(new Option("Income", "Income"));
  } else if (
    transaction.category === "Transfer In" ||
    transaction.category === "Transfer Out"
  ) {
    deleteTransaction(transactionId, "Transfer");
    return;
  } else {
    for (const category of Object.keys(CAT)) {
      if (
        category !== "Income" &&
        category !== "Transfer In" &&
        category !== "Transfer Out"
      ) {
        $("#etf select[name='cat']").add(new Option(category, category));
      }
    }
  }

  $("#etf input[name='date']").value = transaction.date;
  $("#etf input[name='des']").value = transaction.description;
  $("#etf select[name='cat']").value = transaction.category;
  $("#etf input[name='amount']").value = transaction.amount;

  $("#delete-transaction-btn").onclick = function () {
    $("#etf").reset();
    dlg.close();
    deleteTransaction(transactionId);
  };

  $("#etf").onsubmit = async function (e) {
    e.preventDefault();
    const date = $("#etf input[name='date']").value;
    const description = $("#etf input[name='des']").value.trim();
    const category = $("#etf select[name='cat']").value;
    const amount = parseFloat($("#etf input[name='amount']").value);

    if (!date || !description || !category || isNaN(amount)) {
      showToast("Please fill in all required fields.", "error");
      return;
    }

    if (amount <= 0) {
      showToast("Amount must be greater than zero.", "error");
      return;
    }

    if (
      date === transaction.date &&
      description === transaction.description &&
      category === transaction.category &&
      amount === transaction.amount
    ) {
      $("#etf").reset();
      dlg.close();
      showToast("No changes made to the transaction.", "success");
      return;
    }
    const { data, error } = await supabase.rpc("edit_transaction", {
      p_transaction_id: transactionId,
      p_date: date,
      p_description: description,
      p_category: category,
      p_amount: amount,
    });

    if (error) {
      showToast("Failed to update transaction.", "error");
      return;
    }

    $("#etf").reset();
    dlg.close();
    if (amount !== transaction.amount) {
      startLoading();
      clearDonutCache();
      headerData = await fetchHeaderData();
      donutData = await cacheDonut();
      walletData = await fetchWallet();
      transactionData = await fetchTransactions();

      renderHeader(headerData);
      renderWallets($("#home-wallets"), walletData);
      renderDonut($("#home-donut"), donutData);
      renderTransactions($("tbody"), transactionData);
      stopLoading();
    } else if (category !== transaction.category || date !== transaction.date) {
      startLoading($("#home-donut"));
      startLoading($("#home-records"));
      clearDonutCache();
      donutData = await cacheDonut();
      transactionData = await fetchTransactions();

      renderDonut($("#home-donut"), donutData);
      renderTransactions($("tbody"), transactionData);
      stopLoading($("#home-donut"));
      stopLoading($("#home-records"));
    } else {
      startLoading($("#home-records"));
      transactionData = await fetchTransactions();
      renderTransactions($("tbody"), transactionData);
      stopLoading($("#home-records"));
    }
    showToast("Transaction updated successfully.", "success");
  };

  dlg.showModal();
}

// Delete Transaction Dialog
function deleteTransaction(transactionId, type = "Transaction") {
  const dlg = type === "Transfer" ? $("#dtdlg") : $("#drdlg");
  const warning = $(".warning", dlg);
  const tData = transactionData.transactions.find(
    (t) => t.id === transactionId,
  );

  if (type === "Transfer") {
    warning.textContent = `Delete this ${fmt(tData.amount)} transfer to ${tData.alternate_wallet}?`;

    $("#dtf").onsubmit = async function (e) {
      e.preventDefault();
      const { error } = await supabase.rpc("delete_transfer", {
        p_transfer_id: tData.transfer_group_id,
      });

      if (error) {
        showToast("Failed to delete transfer.", "error");
        return;
      }

      dlg.close();

      startLoading($("#home-wallet"));
      startLoading($("#home-records"));
      walletData = await fetchWallet();
      transactionData = await fetchTransactions();
      renderWallets($("#home-wallets"), walletData);
      renderTransactions($("tbody"), transactionData);
      stopLoading($("#home-wallet"));
      stopLoading($("#home-records"));
      showToast(`${type} deleted successfully.`, "success");
    };
  } else {
    warning.textContent = `Delete "${tData.description}" (${tData.category}) transaction of ${fmt(tData.amount)}?`;

    $("#drf").onsubmit = async function (e) {
      e.preventDefault();
      const { error } = await supabase.rpc("delete_transaction", {
        p_transaction_id: transactionId,
      });

      if (error) {
        showToast("Failed to delete transaction.", "error");
        return;
      }

      dlg.close();

      startLoading();
      headerData = await fetchHeaderData();
      walletData = await fetchWallet();
      clearDonutCache();
      donutData = await cacheDonut();
      transactionData = await fetchTransactions();
      renderHeader(headerData);
      renderWallets($("#home-wallets"), walletData);
      renderDonut($("#home-donut"), donutData);
      renderTransactions($("tbody"), transactionData);
      stopLoading();
      showToast(`${type} deleted successfully.`, "success");
    };
  }

  dlg.showModal();
}

// Create Automation Dialog
function createAutomation() {
  const today = new Date().toISOString().split("T")[0];
  const dlg = $("#cadlg");
  $("#cf input[name='date']").value = today;

  const select = $("#cf select[name='cat']");

  select.innerHTML = "";

  for (const category of Object.keys(CAT)) {
    if (category !== "Transfer In" && category !== "Transfer Out") {
      $("#cf select[name='cat']").add(new Option(category, category));
    }
  }

  $("#cf select[name='cat']").add(new Option("Transfer", "Transfer"));

  $("#ef select[name='wallet']").innerHTML = "";
  $("#ef select[name='recipient']").innerHTML = "";

  for (const w of walletData) {
    $("#cf select[name='wallet']").add(new Option(w.name, w.id));
    $("#cf select[name='recipient']").add(new Option(w.name, w.id));
  }

  $("#cf select[name='recipient']").hidden = true;

  select.addEventListener("change", function () {
    const recipient = $('[name="recipient"]', $("#cf"));

    if (select.value === "Transfer") {
      recipient.hidden = false;
    } else {
      recipient.hidden = true;
    }
  });

  dlg.showModal();

  $("#cf").onsubmit = async function (e) {
    e.preventDefault();
    const date = $("#cf input[name='date']").value;
    const description = $("#cf input[name='des']").value.trim();
    const category = $("#cf select[name='cat']").value;
    const wallet = $("#cf select[name='wallet']").value;
    const intervalUnit = $("#cf select[name='interval-unit']").value;
    const intervalValue = parseInt($("#cf input[name='interval-value']").value);
    const amount = parseFloat($("#cf input[name='amount']").value);
    const recipient_wallet =
      category === "Transfer" ? $("#cf select[name='recipient']").value : "";

    if (
      !date ||
      !description ||
      !category ||
      !wallet ||
      isNaN(intervalValue) ||
      isNaN(amount)
    ) {
      showToast("Please fill in all required fields.", "error");
      return;
    }

    if (date < today) {
      showToast("Scheduled date cannot be in the past.", "error");
      return;
    }

    if (category === "Transfer" && !recipient_wallet) {
      showToast("Please select a recipient wallet for the transfer.", "error");
      return;
    }

    if (category === "Transfer" && wallet === recipient_wallet) {
      showToast("Sender and recipient wallets cannot be the same.", "error");
      return;
    }

    if (intervalValue <= 0) {
      showToast("Interval value must be greater than zero.", "error");
      return;
    }

    if (amount <= 0) {
      showToast("Amount must be greater than zero.", "error");
      return;
    }

    const { error } = await supabase.from("automation").insert({
      scheduled_date: date,
      description: description,
      category: category === "Transfer" ? "Transfer Out" : category,
      wallet_from: wallet,
      interval: intervalUnit,
      value: intervalValue,
      amount: amount,
      wallet_to: recipient_wallet ? recipient_wallet : null,
    });

    if (error) {
      console.error("Error creating automation:", error);
      showToast("Failed to create automation. Please try again.", "error");
      return;
    }

    dlg.close();
    $("#cf").reset();
    startLoading();
    automationData = await fetchAutomations();
    renderAutomations($("#all-automations tbody"), automationData);
    if (date === today) {
      let wallet_from, wallet_to;
      for (const w of walletData) {
        if (w.id === wallet) {
          wallet_from = w;
        } else if (w.id === recipient_wallet) {
          wallet_to = w;
        }
      }
      if (category === "Transfer") {
        const transfer_id = crypto.randomUUID();

        const { data, error } = await supabase.rpc("create_transfer", {
          p_source_wallet_id: wallet,
          p_recipient_wallet_id: recipient_wallet,
          p_source_wallet_name: wallet_from.name,
          p_recipient_wallet_name: wallet_to.name,
          p_date: new Date().toISOString().split("T")[0],
          p_amount: amount,
          p_currency: wallet_from.currency,
          p_transfer_id: transfer_id,
        });

        if (error) {
          showToast("Failed to create transfer.", "error");
          return;
        }
      } else if (category === "Income") {
        const { data, error } = await supabase.rpc("create_income", {
          p_wallet_id: wallet,
          p_date: date,
          p_description: description,
          p_amount: amount,
          p_currency: wallet_from.currency,
        });

        if (error) {
          showToast("Failed to create income transaction.", "error");
          return;
        }
      } else {
        const { data, error } = await supabase.rpc("create_expense", {
          p_wallet_id: wallet,
          p_date: date,
          p_description: description,
          p_category: category,
          p_amount: amount,
          p_currency: wallet_from.currency,
        });

        if (error) {
          showToast("Failed to create transaction.", "error");
          return;
        }
      }
      headerData = await fetchHeaderData();
      clearDonutCache();
      donutData = await cacheDonut();
      walletData = await fetchWallet();
      transactionData = await fetchTransactions();
    }
    stopLoading();
    showToast("Automation created successfully.", "success");
  };
}

// Edit Automation Dialog
function editAutomation(automationId) {
  const automation = automationData.automations.find(
    (a) => a.id === automationId,
  );

  if (!automation) {
    console.error("Automation not found");
    return;
  }

  const dlg = $("#eadlg");

  const select = $("#ef select[name='cat']");

  select.innerHTML = "";

  for (const category of Object.keys(CAT)) {
    if (category !== "Transfer In" && category !== "Transfer Out") {
      $("#ef select[name='cat']").add(new Option(category, category));
    }
  }

  $("#ef select[name='cat']").add(new Option("Transfer", "Transfer"));

  $("#ef select[name='wallet']").innerHTML = "";
  $("#ef select[name='recipient']").innerHTML = "";

  for (const w of walletData) {
    $("#ef select[name='wallet']").add(new Option(w.name, w.id));
    $("#ef select[name='recipient']").add(new Option(w.name, w.id));
  }

  if (automation.category === "Transfer Out") {
    $("#ef select[name='recipient']").hidden = false;
  } else {
    $("#ef select[name='recipient']").hidden = true;
  }

  let categoryValue;
  if (automation.category === "Transfer Out") {
    categoryValue = "Transfer";
  } else {
    categoryValue = automation.category;
  }

  $("#ef input[name='date']").value = automation.scheduled_date;
  $("#ef input[name='des']").value = automation.description;
  $("#ef select[name='cat']").value = categoryValue;
  $("#ef select[name='wallet']").value = automation.wallet_from;
  $("#ef select[name='interval-unit']").value = automation.interval;
  $("#ef input[name='interval-value']").value = automation.value;
  $("#ef input[name='amount']").value = automation.amount;

  if (automation.wallet_to) {
    $("#ef select[name='recipient']").value = automation.wallet_to;
  }

  $("#delete-automation-btn").onclick = function () {
    $("#ef").reset();
    dlg.close();
    deleteAutomation(automationId);
  };

  dlg.showModal();

  $("#ef").onsubmit = async function (e) {
    e.preventDefault();
    const date = $("#ef input[name='date']").value;
    const description = $("#ef input[name='des']").value.trim();
    const category = $("#ef select[name='cat']").value;
    const wallet = $("#ef select[name='wallet']").value;
    const intervalUnit = $("#ef select[name='interval-unit']").value;
    const intervalValue = parseInt($("#ef input[name='interval-value']").value);
    const amount = parseFloat($("#ef input[name='amount']").value);
    const recipient_wallet =
      category === "Transfer" ? $("#ef select[name='recipient']").value : null;

    const today = new Date().toISOString().split("T")[0];
    if (date < today) {
      showToast("Scheduled date cannot be in the past.", "error");
      return;
    }

    if (category === "Transfer" && !recipient_wallet) {
      showToast("Please select a recipient wallet for the transfer.", "error");
      return;
    }

    if (category === "Transfer" && wallet === recipient_wallet) {
      showToast("Sender and recipient wallets cannot be the same.", "error");
      return;
    }

    if (intervalValue <= 0) {
      showToast("Interval value must be greater than zero.", "error");
      return;
    }

    if (amount <= 0) {
      showToast("Amount must be greater than zero.", "error");
      return;
    }

    if (
      date === automation.scheduled_date &&
      description === automation.description &&
      category === categoryValue &&
      wallet === automation.wallet_from &&
      intervalUnit === automation.interval &&
      intervalValue === automation.value &&
      amount === automation.amount &&
      recipient_wallet === automation.wallet_to
    ) {
      showToast("No changes made to the automation.", "success");
      $("#ef").reset();
      dlg.close();
      return;
    }

    const { error } = await supabase
      .from("automation")
      .update({
        scheduled_date: date,
        description: description,
        category: category === "Transfer" ? "Transfer Out" : category,
        wallet_from: wallet.id,
        interval: intervalUnit,
        value: intervalValue,
        amount: amount,
        wallet_to: recipient_wallet?.id || null,
      })
      .eq("id", automationId);

    if (error) {
      showToast("Failed to update automation. Please try again.", "error");
      return;
    }

    dlg.close();
    $("#cf").reset();
    startLoading();
    automationData = await fetchAutomations();
    renderAutomations($("#all-automations tbody"), automationData);
    if (date === today) {
      let wallet_from, wallet_to;
      for (const w of walletData) {
        if (w.id === wallet) {
          wallet_from = w;
        }
        if (recipient_wallet) {
          if (w.id === recipient_wallet.id) {
            wallet_to = w;
          }
        }
      }
      if (category === "Transfer") {
        const transfer_id = crypto.randomUUID();
        const { data, error } = await supabase.rpc("create_transfer", {
          p_source_wallet_id: wallet,
          p_recipient_wallet_id: recipient_wallet,
          p_source_wallet_name: wallet_from.name,
          p_recipient_wallet_name: wallet_to.name,
          p_date: new Date().toISOString().split("T")[0],
          p_amount: amount,
          p_currency: wallet_from.currency,
          p_transfer_id: transfer_id,
        });

        if (error) {
          showToast("Failed to create transfer.", "error");
          return;
        }
      } else if (category === "Income") {
        const { data, error } = await supabase.rpc("create_income", {
          p_wallet_id: wallet,
          p_date: date,
          p_description: description,
          p_amount: amount,
          p_currency: wallet_from.currency,
        });

        if (error) {
          showToast("Failed to create income transaction.", "error");
          return;
        }
      } else {
        const { data, error } = await supabase.rpc("create_expense", {
          p_wallet_id: wallet,
          p_date: date,
          p_description: description,
          p_category: category,
          p_amount: amount,
          p_currency: wallet_from.currency,
        });

        if (error) {
          showToast("Failed to create transaction.", "error");
          return;
        }
      }
      headerData = await fetchHeaderData();
      clearDonutCache();
      donutData = await cacheDonut();
      walletData = await fetchWallet();
      transactionData = await fetchTransactions();
    }
    stopLoading();
    showToast("Automation updated successfully.", "success");
  };
}

$("#ef select[name='cat']").addEventListener("change", function () {
  const recipient = $('[name="recipient"]', $("#ef"));

  if (select.value === "Transfer") {
    recipient.hidden = false;
  } else {
    recipient.hidden = true;
  }
});

// Delete Automation Dialog
function deleteAutomation(automationId) {
  const dlg = $("#dadlg");
  const warning = $("#daw");
  const a = automationData.automations.find((a) => a.id === automationId);

  if (!a) {
    console.error("Automation not found");
    return;
  }

  let interval;
  if (a.interval === "Daily") {
    if (a.value > 1) {
      interval = "every " + a.value + " days";
    } else {
      interval = "everyday";
    }
  } else if (a.interval === "Weekly") {
    if (a.value > 1) {
      interval = "every " + a.value + " weeks";
    } else {
      interval = "every week";
    }
  } else if (a.interval === "Monthly") {
    if (a.value > 1) {
      interval = "every " + a.value + " months";
    } else {
      interval = "every month";
    }
  } else if (a.interval === "Yearly") {
    if (a.value > 1) {
      interval = "every " + a.value + " years";
    } else {
      interval = "every year";
    }
  }
  warning.textContent = `Delete "${a.description}" automation scheduled for ${interval}?`;

  dlg.showModal();

  $("#daf").onsubmit = async function (e) {
    e.preventDefault();
    const { error } = await supabase
      .from("automation")
      .delete()
      .eq("id", automationId);

    if (error) {
      showToast("Failed to delete automation. Please try again.", "error");
      return;
    }

    dlg.close();
    startLoading();
    automationData = await fetchAutomations();
    renderAutomations($("#all-automations tbody"), automationData);
    stopLoading();
    showToast("Automation deleted successfully.", "success");
  };
}

// Global Action
document.addEventListener("click", function (e) {
  const actElement = e.target.closest("[data-act]");
  let a;
  if (actElement) {
    a = actElement.dataset.act;
  }
  if (a === "new") {
    createW();
  }
  if (a === "newa") {
    createAutomation();
  }

  if (a === "newc") {
    createCategory();
  }
});

// Hide and Show Recipient Field Based on Category Selection
$("#ef select[name='cat']").addEventListener("change", function () {
  const recipient = $('[name="recipient"]', $("#ef"));

  if (select.value === "Transfer") {
    recipient.hidden = false;
  } else {
    recipient.hidden = true;
  }
});

// Change Theme
$("#th").onclick = async function () {
  const b = $("#th");
  if (theme === "dark") {
    theme = "light";
    document.documentElement.dataset.theme = theme;
    icon(b, "moon");
    $("span:not(.ic)", b).textContent = "Dark mode";
  } else {
    theme = "dark";
    document.documentElement.dataset.theme = theme;
    icon(b, "sun");
    $("span:not(.ic)", b).textContent = "Light mode";
  }

  localStorage.setItem("theme", theme);

  const { error } = await supabase
    .from("users")
    .update({ theme: theme })
    .eq("user_id", userData.id);

  if (error) {
    console.error("Failed to update theme:", error);
    showToast("Failed to update theme. Please try again.", "error");
    return;
  }

  showToast("Theme updated successfully.", "success");
};

// Change Currency
$("[data-bind='currency']").addEventListener("change", async (e) => {
  const currency = e.target.value;

  const { error } = await supabase
    .from("users")
    .update({ currency })
    .eq("user_id", userData.id);

  if (error) {
    console.error("Failed to update currency:", error);
    showToast("Failed to update currency.", "error");
    return;
  }

  userData = await fetchUserData();
  rates = await fetchAllRates();
  headerData = await fetchHeaderData();
  clearDonutCache();
  donutData = await cacheDonut();
  renderProfile(userData);
  showToast("Currency updated successfully.", "success");
});

// Change Period
$("[data-bind='period']").addEventListener("change", async (e) => {
  const period = e.target.value;

  const { error } = await supabase
    .from("users")
    .update({ period: period })
    .eq("user_id", userData.id);

  if (error) {
    console.error("Failed to update period:", error);
    showToast("Failed to update period.", "error");
    return;
  }

  userData = await fetchUserData();
  clearDonutCache();
  donutData = await cacheDonut();
  showToast("Period updated successfully.", "success");
});

// Change Limit
const limitInput = $("[data-bind='limit']");
async function saveLimit() {
  const limit = parseInt(limitInput.value);

  if (isNaN(limit) || limit <= 0 || limit > 1000) {
    showToast("Please enter a valid limit between 1 and 1000.", "error");
    return;
  }

  if (limit === records) {
    showToast("No changes made to the limit.", "success");
    return;
  }

  const { error } = await supabase
    .from("users")
    .update({ limit })
    .eq("user_id", userData.id);

  if (error) {
    console.error("Failed to update limit:", error);
    showToast("Failed to update limit.", "error");
    return;
  }

  userData = await fetchUserData();
  clearDonutCache();
  transactionData = await fetchTransactions();

  showToast("Limit updated successfully.", "success");
}

limitInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    saveLimit();
  }
});

// Change Name
$("[data-bind='display-name']").addEventListener("keydown", async (e) => {
  if (e.key === "Enter") {
    const name = e.target.value.trim();

    if (!name) {
      showToast("Name cannot be empty.", "error");
      return;
    }

    if (name === userData.name) {
      showToast("No changes made to the name.", "success");
      return;
    }

    const { data, error } = await supabase.auth.updateUser({
      data: {
        display_name: name,
      },
    });

    if (error) {
      console.error("Failed to update name:", error);
      showToast("Failed to update name.", "error");
      return;
    }

    showToast("Name updated successfully.", "success");
    startLoading();
    userData = await fetchUserData();
    renderProfile(userData);
    renderSettings();
    stopLoading();
  }
});

// Change Email
$("[data-bind='email']").addEventListener("keydown", async (e) => {
  if (e.key === "Enter") {
    const email = e.target.value.trim();

    if (!email) {
      showToast("Email cannot be empty.", "error");
      return;
    }

    const emailRegex =
      /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
    if (!emailRegex.test(email)) {
      showToast("Please enter a valid email address.", "error");
      return;
    }

    if (email === userData.email) {
      showToast("No changes made to the email.", "success");
      return;
    }

    startLoading();
    const { data, error } = await supabase.auth.updateUser({
      email: email,
    });

    if (error) {
      console.error("Failed to update email:", error);
      showToast("Failed to update email.", "error");
      return;
    }

    verify(email, "email_change");
  }
});

// Change Password
$("[data-bind='password']").addEventListener("keydown", async (e) => {
  let score;

  if (e.key === "Enter") {
    const password = e.target.value.trim();

    if (!password) {
      showToast("Password cannot be empty.", "error");
      return;
    }

    if (password.length < 8) {
      showToast("Password must be at least 8 characters long.", "error");
      return;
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

    if (score < 2) {
      showToast(
        "Password must contain uppercase, lowercase, number, and special character.",
        "error",
      );
      return;
    }

    const { error } = await supabase.auth.updateUser({
      password: password,
    });

    if (error) {
      console.error("Failed to update password:", error);
      showToast("Failed to update password.", "error");
      return;
    }

    startLoading();
    userData = await fetchUserData();
    renderProfile(userData);
    renderSettings();
    stopLoading();
    showToast("Password updated successfully.", "success");
  }
});

// Logout
$("#logout-button").onclick = async function () {
  const { error } = await supabase.auth.signOut();
  if (error) {
    console.error("Error signing out:", error);
    showToast("Error signing out. Please try again.", "error");
    return;
  }

  window.location.href = "/landing.html";
};

// Submit verification code
$("#vf").addEventListener("submit", async (e) => {
  e.preventDefault();

  const type = $("#vdlg").dataset.type;

  const code = $('input[name="code"]').value.trim();

  const { data, error } = await supabase.auth.verifyOtp({
    email: $("#vdlg").dataset.email,
    token: code,
    type: type,
  });

  if (error) {
    showToast("Invalid verification code. Please try again.", "error");
    $('input[name="code"]').value = "";
    return;
  }

  // Close dialog and redirect
  $("#vdlg").close();

  userData = await fetchUserData();
  renderProfile(userData);
  renderSettings();
  stopLoading();
  showToast("Email updated successfully.", "success");
});

// Resend verification code
$("#resendCode").addEventListener("click", async () => {
  const type = $("#vdlg").dataset.type;

  const { data, error } = await supabase.auth.resend({
    email: userData.email,
    type: type,
  });

  if (error) {
    showToast("Error resending code. Please try again later.", "error");
    return;
  }
  startCountdown();

  showToast(
    "Verification code resent. Check your email and spam folder.",
    "success",
  );
});

// Clear resend expiry and countdown when dialog is closed
$("#vdlg").addEventListener("close", (e) => {
  sessionStorage.removeItem("resendExpiry");
  clearInterval(countdownInterval);
  $("#resendCode").disabled = false;
  $("#resendCode").textContent = "Resend";
});

// Restrict code input to numbers only
$('input[name="code"]').addEventListener("input", (e) => {
  e.target.value = e.target.value.replace(/[^0-9]/g, "");
});

// Changes wallet render based on screen size
const mobileQuery = window.matchMedia("(max-width: 1099px)");

mobileQuery.addEventListener("change", () => {
  renderWallets($("#home-wallets"), walletData);
});

// Manage Category Dialog
function manageCategory() {
  const dlg = $("#mcdlg");
  const host = $("#all-categories tbody");
  host.innerHTML = "";

  let count = 0;
  for (const category of Object.keys(CAT)) {
    const r = tplf("t-row-category");
    count++;

    if (
      category === "Income" ||
      category === "Transfer In" ||
      category === "Transfer Out"
    ) {
      r.style.pointerEvents = "none";
      r.classList.add("no-hover");
    }

    bind(r, {
      name: category,
      colour: CAT[category],
    });

    $(".dot", r).style.background = CAT[category];

    r.onclick = function () {
      editCategory(category);
    };

    host.appendChild(r);
  }
  bind($("#all-categories"), {
    count: count + " records",
    shown: count + " of " + count,
  });

  dlg.showModal();
}
$("#mcat").onclick = function () {
  manageCategory();
};

$("#mcdlg").addEventListener("click", (e) => {
  const dialog = $("#mcdlg");
  const rect = dialog.getBoundingClientRect();

  const outside =
    e.clientX < rect.left ||
    e.clientX > rect.right ||
    e.clientY < rect.top ||
    e.clientY > rect.bottom;

  if (outside) dialog.close();
});

//Create Category
function createCategory() {
  $("#mcdlg").close();
  const dlg = $("#ccdlg");
  const color = randomColor();
  const hexInput = $("[data-name='colorHex']");
  const colorInput = $("[data-name='colorPicker']");

  hexInput.value = color;
  colorInput.value = color;

  // Color Picker Synchronization
  colorInput.oninput = function () {
    hexInput.value = colorInput.value;
  };

  hexInput.oninput = function () {
    if (!hexInput.value.startsWith("#")) {
      colorInput.value = "#" + hexInput.value;
    } else {
      colorInput.value = hexInput.value;
    }
  };

  $("#ccf").onsubmit = async function (e) {
    e.preventDefault();
    const name = $("#ccf input[name='name']").value.trim();
    const colour = colorInput.value;

    if (!name || !colour) {
      showToast("Please fill in all required fields.", "error");
      return;
    }

    if (Object.keys(CAT).includes(name)) {
      showToast("Category name already exists.", "error");
      return;
    }

    const { error } = await supabase.from("categories").insert({
      category: name,
      color: colour,
    });

    if (error) {
      console.error("Error creating category:", error);
      showToast("Failed to create category. Please try again.", "error");
      return;
    }

    showToast("Category created successfully.", "success");
    dlg.close();
    $("#ccf").reset();
    CAT = await fetchCAT();
    manageCategory();
    $("#mcdlg").showModal();
  };
  dlg.showModal();
}

// Edit Category
function editCategory(categoryName) {
  $("#mcdlg").close();
  const dlg = $("#ecdlg");
  const colorInput = $("[data-name='colorPicker']", dlg);
  const hexInput = $("[data-name='colorHex']", dlg);
  const name = $("[name='name']", dlg);

  name.value = categoryName;
  colorInput.value = CAT[categoryName];
  hexInput.value = CAT[categoryName];

  // Color Picker Synchronization
  colorInput.oninput = function () {
    hexInput.value = colorInput.value;
  };

  hexInput.oninput = function () {
    if (!hexInput.value.startsWith("#")) {
      colorInput.value = "#" + hexInput.value;
    } else {
      colorInput.value = hexInput.value;
    }
  };

  $("#delete-category-btn").onclick = function () {
    $("#ecf").reset();
    dlg.close();
    deleteCategory(categoryName);
  };

  $("#ecf").onsubmit = async function (e) {
    e.preventDefault();
    const newName = name.value.trim();
    const newColor = colorInput.value;

    if (!newName || !newColor) {
      showToast("Please fill in all required fields.", "error");
      return;
    }

    if (Object.keys(CAT).includes(newName) && newName !== categoryName) {
      showToast("Category name already exists.", "error");
      return;
    }

    const { error } = await supabase
      .from("categories")
      .update({
        category: newName,
        color: newColor,
      })
      .eq("category", categoryName);

    if (error) {
      console.error("Error updating category:", error);
      showToast("Failed to update category. Please try again.", "error");
      return;
    }

    showToast("Category updated successfully.", "success");
    dlg.close();
    $("#ecf").reset();
    CAT = await fetchCAT();
    manageCategory();
    $("#mcdlg").showModal();
  };
  dlg.showModal();
}
// Delete Category
function deleteCategory(categoryName) {
  const dlg = $("#dcdlg");
  $("#dch").textContent = 'Delete "' + categoryName + '" category?';

  $("#dcf").onsubmit = async function (e) {
    e.preventDefault();
    const { error } = await supabase
      .from("categories")
      .delete()
      .eq("category", categoryName);

    if (error) {
      console.error("Error deleting category:", error);
      showToast("Failed to delete category. Please try again.", "error");
      return;
    }

    showToast("Category deleted successfully.", "success");
    dlg.close();
    CAT = await fetchCAT();
    manageCategory();
    $("#mcdlg").showModal();
  };
  dlg.showModal();
}
