import { supabase } from "./supabase.js";

/* ---- Global variables ---- */
let records;
let P;
let theme = localStorage.getItem("theme") || null;
let sortKey = "date";
let sortDirection = "desc";
let allWallets = [];
let filteredData = [];
let rates = { MYR: null, USD: null, SGD: null };
let CAT = {
  temp: "#000000",
  data: "#000000",
};
const FA = { off: "eye-slash", up: "arrow-up", down: "arrow-down" };
const main = $("#main");
const menu = $("#menu");
const tip = $("#tip");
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
let toastTimeout;

/* ---- Load Site ---- */
// Get Wallet ID from URL
checkAuth();
if (theme) {
  document.documentElement.dataset.theme = theme;
}

const urlParams = new URLSearchParams(window.location.search);
const walletId = urlParams.get("id");
updateLastUsed();
setBackButtonUrl();
reload();

loadPage();

/* ---- Helper functions ---- */
async function loadPage() {
  startLoading();
  renderTransactionsTable($("#wallet-records"), CAT);
  renderTransactions($("tbody"), transactionData);
  renderDonut($("#wallet-donut"), donutData);

  try {
    userData = await fetchUserData();
    document.documentElement.dataset.theme = theme;
    walletData = await fetchAllWallets();
    rates = await fetchAllRates();
    transactionData = await fetchTransactionData();
    donutData = await cacheDonut();
    CAT = await fetchCAT();

    renderuserProfile(userData);
    renderWallet($("#v-wallet"), walletData);
    renderTransactionsTable($("#wallet-records"), CAT);
    renderTransactions($("tbody"), transactionData);
    renderDonut($("#wallet-donut"), donutData);
  } finally {
    stopLoading();
  }
}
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

function reload() {
  $("#logo").onclick = function () {
    location.reload();
  };
}

async function updateLastUsed() {
  const { data, error } = await supabase
    .from("wallets")
    .update({ last_used: new Date().toISOString() })
    .eq("id", walletId);

  if (error) {
    console.error("Error updating last used:", error);
  }
}

// Set the return URL for the "Back" button on the wallet page
function setBackButtonUrl() {
  const urlParams = new URLSearchParams(window.location.search);
  const fromPage = urlParams.get("from");
  let value;
  if (fromPage === "home") {
    value = "Home";
    $('[data-n="home"]').classList.add("on");
  } else if (fromPage === "wallets") {
    value = "Wallets";
    $('[data-n="wallets"]').classList.add("on");
  }

  $("#back").href = "index.html#" + fromPage;
  $("#back").innerHTML =
    '<span class="ic"><i class="fa-solid fa-arrow-left"></i></span>' + value;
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

// Show a toast message for a few seconds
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

/* ---- Fetch and Render ---- */
// Others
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
  if (walletData) {
    const base = walletData.currency;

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
  P = userdata.period || 30;
  records = userdata.limit || 100;

  return {
    name: user.user_metadata?.display_name,
    profile_picture: userdata.profile_picture,
    currency: userdata.currency,
  };
}

function renderuserProfile(data) {
  $("#profile-avatar").textContent =
    data.name.charAt(0) + data.name.split(" ")[1].charAt(0);
  $("#profile-name").textContent = data.name;
  $("#profile-cur").textContent = data.currency;
}

// Wallet
async function fetchWalletData() {
  const { data: wallets, error } = await supabase
    .from("wallets")
    .select("*")
    .eq("id", walletId)
    .single();

  if (error) {
    console.error("Error fetching wallets:", error);
    return [];
  }

  return wallets;
}

async function fetchAllWallets() {
  let data;
  allWallets = [];

  const { data: wallets, error } = await supabase.from("wallets").select("*");

  if (error) {
    console.error("Error fetching wallets:", error);
    return [];
  }

  for (const wallet of wallets) {
    if (wallet.id === walletId) {
      data = wallet;
    } else {
      allWallets.push({
        id: wallet.id,
        name: wallet.name,
      });
    }
  }

  return data;
}

function renderWallet(host, walletData) {
  bind(host, {
    wname: walletData.name,
    wbal: fmt(walletData.balance, walletData.currency),
    wmeta: walletData.purpose + " · " + walletData.currency,
  });

  $("#v-wallet .wi").style.cssText =
    "background:" + walletData.color + "22;color:" + walletData.color;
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

    result = await supabase.rpc("get_wallet_daily_summary", {
      selected_wallet_id: walletId,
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

    result = await supabase.rpc("get_wallet_weekly_summary", {
      selected_wallet_id: walletId,
      initial_date: initialDate,
      end_date: endDate,
      myr_rate: rates.MYR,
      usd_rate: rates.USD,
      sgd_rate: rates.SGD,
    });
  } else if (days === 30) {
    const month = date.getMonth() + 1;
    const year = date.getFullYear();

    result = await supabase.rpc("get_wallet_monthly_summary", {
      selected_wallet_id: walletId,
      selected_month: month,
      selected_year: year,
      myr_rate: rates.MYR,
      usd_rate: rates.USD,
      sgd_rate: rates.SGD,
    });
  } else if (days === 365) {
    const year = date.getFullYear();

    result = await supabase.rpc("get_wallet_yearly_summary", {
      selected_wallet_id: walletId,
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
  const T = donutData.expenses;

  //   Display Total Income and Total Expense
  bind($("#v-wallet"), {
    winc: fmt(donutData.income),
    wexp: fmt(donutData.expenses),
  });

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
      if (host === $("#wallet-donut")) {
        document.getElementById("income-title").textContent =
          "Income, " + LBL[P];
        document.getElementById("expenses-title").textContent =
          "Expenses, " + LBL[P];
      }
      donutData = await cacheDonut();
      renderDonut(host, donutData);
    }
  };
}

// Transactions
function renderTransactionsTable(host, cat) {
  host.innerHTML = "";
  const table = tpl("t-records");
  const categoriesName = Object.keys(cat);

  if (sortKey === "date" && sortDirection === "desc") {
    $("th button[data-k='date']", table).innerHTML =
      'Date <i class="fa-solid fa-arrow-down"></i>';
  } else if (sortKey === "date" && sortDirection === "asc") {
    $("th button[data-k='date']", table).innerHTML =
      'Date <i class="fa-solid fa-arrow-up"></i>';
  }
  host.appendChild(table);

  const categoryOption = $("select[data-f='c']", host);

  const categories = new Set();

  for (const category of categoriesName) {
    if (category) categories.add(category);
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
      startLoading($("#wallet-records"));
      $('[data-f="q"]', host).value = "";
      $('[data-f="t"]', host).value = "";
      $('[data-f="c"]', host).value = "";
      $('[data-f="from"]', host).value = "";
      $('[data-f="to"]', host).value = "";
      transactionData = await fetchTransactionData();
      renderTransactions($("tbody"), transactionData);
      stopLoading($("#wallet-records"));
    }
  };

  // Filter records
  const filters = {
    q: "",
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

        startLoading($("#wallet-records"));
        filteredData = await fetchFilterRecords(
          filters.q,
          filters.type,
          filters.category,
          filters.startDate,
          filters.endDate,
        );

        if (filteredData && currentFilterId === latestFilterId) {
          renderTransactions($("tbody"), filteredData);
        }
        stopLoading($("#wallet-records"));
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

async function fetchTransactionData() {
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
    .eq("wallet_id", walletId)
    .order("date", { ascending: false })
    .order("id", { ascending: false })
    .limit(records);

  if (txError) {
    console.error("Error fetching transactions:", txError);
    return [];
  }

  const { data: txCount, error } = await supabase.rpc(
    "get_transaction_count_wallet",
    { selected_wallet_id: walletId },
  );

  if (error) {
    console.error("Error fetching transaction count:", error);
    return 0;
  }

  return { transactions: tx, total: txCount };
}

function renderTransactions(host, tx) {
  host.innerHTML = "";
  const data = tx.transactions;
  let count = data.length;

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
      for (const wallet of allWallets) {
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
      date: fd(t.date),
      desc: t.description,
      cat: t.category,
      wallet: t.wallets.name,
      type: typeText,
      amt: sign + " " + fmt(t.amount, "MYR"),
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

    r.addEventListener("click", () => {
      editTransaction(t.id);
    });

    host.appendChild(r);
  }

  // Update the record count
  let shownText = "";
  shownText = "Showing " + count + " of " + tx.total;

  bind($("#wallet-records"), {
    count: count + " records",
    shown: shownText,
  });
}

async function fetchFilterRecords(des, type, category, startDate, endDate) {
  let query = supabase
    .from("transactions")
    .select(
      `
  *,
  wallets!inner (
    name
  )
`,
    )
    .eq("wallet_id", walletId);

  // Filter by transaction description
  if (des) {
    query = query.ilike("description", `%${des}%`);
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
    .order("date", {
      ascending: false,
    })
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

/* ---- Project Features ---- */
// Edit Wallet Dialog
$("#wallet-icon").addEventListener("click", editW);
$("#wallet-name").addEventListener("click", editW);
function editW() {
  const dlg = $("#edlg");
  $("#ewf input[name='name']").value = walletData.name;
  $("#ewf input[name='purpose']").value = walletData.purpose;
  $("#ewf input[name='colorHex']").value = walletData.color;
  $("#ewf input[name='colorPicker']").value = walletData.color;
  $("#ewf select[name='cur']").value = walletData.currency;

  dlg.showModal();

  // Color Picker Synchronization
  const hexInput = $("#ecolorHex");
  const colorInput = $("#ecolorPicker");

  colorInput.addEventListener("input", function () {
    hexInput.value = colorInput.value;
  });

  hexInput.addEventListener("input", function () {
    if (!hexInput.value.startsWith("#")) {
      colorInput.value = "#" + hexInput.value;
    } else {
      colorInput.value = hexInput.value;
    }
  });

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
      name === walletData.name &&
      purpose === walletData.purpose &&
      colorHex === walletData.color &&
      cur === walletData.currency
    ) {
      $("#ewf").reset();
      $("#edlg").close();
      showToast("No changes made to the wallet.", "success");
      return;
    }

    if (
      allWallets.some(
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

    $("#ewf").reset();
    $("#edlg").close();
    if (cur !== walletData.currency) {
      const exchangeRate = await fetchExchangeRate(walletData.currency, cur);
      const { data, error } = await supabase.rpc("change_wallet_currency", {
        p_wallet_id: walletId,
        p_currency: cur,
        p_rate: exchangeRate,
      });
      if (error) {
        showToast("Failed to update wallet currency.", "error");
        return;
      }
      startLoading($("#wallet-balance"));
      startLoading($("#wallet-donut"));
      clearDonutCache();
      donutData = await cacheDonut();
      walletData = await fetchWalletData();
      renderWallet($("#v-wallet"), walletData);
      renderDonut($("#wallet-donut"), donutData);
      stopLoading($("#wallet-balance"));
      stopLoading($("#wallet-donut"));
    } else {
      walletData = await fetchWalletData();
      renderWallet($("#v-wallet"), walletData);
    }
    showToast("Wallet updated successfully.", "success");
  };
}

// Create Income Dialog
$("#add-income-btn").addEventListener("click", createIncome);
function createIncome() {
  const today = new Date().toISOString().split("T")[0];
  const dlg = $("#cidlg");
  $("#cif input[name='date']").value = today;

  dlg.showModal();

  $("#cif").onsubmit = async function (e) {
    e.preventDefault();
    const today = new Date().toISOString().split("T")[0];
    const date = $("#cif input[name='date']").value;
    const description = $("#cif input[name='des']").value.trim();
    const amount = parseFloat($("#cif input[name='amount']").value);

    if (date > today) {
      showToast("Date cannot be in the future.", "error");
      return;
    }
    if (!description) {
      showToast("Description cannot be empty.", "error");
      return;
    }
    if (isNaN(amount) || amount <= 0) {
      showToast("Amount must be a positive number.", "error");
      return;
    }

    const { data, error } = await supabase.rpc("create_income", {
      p_wallet_id: walletId,
      p_date: date,
      p_description: description,
      p_amount: amount,
      p_currency: walletData.currency,
    });

    if (error) {
      showToast("Failed to create income transaction.", "error");
      return;
    }

    $("#cif").reset();
    dlg.close();
    startLoading();
    clearDonutCache();
    transactionData = await fetchTransactionData();
    donutData = await cacheDonut();
    walletData = await fetchWalletData();
    renderWallet($("#v-wallet"), walletData);
    renderTransactions($("tbody"), transactionData);
    renderDonut($("#wallet-donut"), donutData);
    stopLoading();
    showToast("Income added successfully.", "success");
  };
}

// Create Trannsaction Dialog
$("#create-transaction-btn").addEventListener("click", createTransaction);
function createTransaction() {
  const today = new Date().toISOString().split("T")[0];
  const dlg = $("#ctdlg");
  $("#ctf input[name='date']").value = today;
  const select = $("#ctf select[name='cat']");

  select.innerHTML = "";

  for (const category of Object.keys(CAT)) {
    if (
      category !== "Income" &&
      category !== "Transfer In" &&
      category !== "Transfer Out"
    ) {
      $("#ctf select[name='cat']").add(new Option(category, category));
    }
  }
  dlg.showModal();

  $("#ctf").onsubmit = async function (e) {
    e.preventDefault();
    const today = new Date().toISOString().split("T")[0];
    const date = $("#ctf input[name='date']").value;
    const description = $("#ctf input[name='des']").value.trim();
    const category = $("#ctf select[name='cat']").value;
    const amount = parseFloat($("#ctf input[name='amount']").value);

    if (date > today) {
      showToast("Date cannot be in the future.", "error");
      return;
    }
    if (!description) {
      showToast("Description cannot be empty.", "error");
      return;
    }
    if (!category) {
      showToast("Category cannot be empty.", "error");
      return;
    }
    if (isNaN(amount) || amount <= 0) {
      showToast("Amount must be a positive number.", "error");
      return;
    }

    const { data, error } = await supabase.rpc("create_expense", {
      p_wallet_id: walletId,
      p_date: date,
      p_description: description,
      p_category: category,
      p_amount: amount,
      p_currency: walletData.currency,
    });

    if (error) {
      showToast("Failed to create transaction.", "error");
      return;
    }

    $("#ctf").reset();
    dlg.close();
    startLoading();
    clearDonutCache();
    transactionData = await fetchTransactionData();
    donutData = await cacheDonut();
    walletData = await fetchWalletData();
    renderWallet($("#v-wallet"), walletData);
    renderTransactions($("tbody"), transactionData);
    renderDonut($("#wallet-donut"), donutData);
    stopLoading();
    showToast("Transaction created successfully.", "success");
  };
}

// Transfer Money Dialog
$("#transfer-money-btn").addEventListener("click", transferMoney);
function transferMoney() {
  const dlg = $("#tdlg");
  const select = $("#ttf select[name='wallet']");
  select.innerHTML = "";

  for (const wallet of allWallets) {
    $("#ttf select[name='wallet']").add(new Option(wallet.name, wallet.name));
  }
  dlg.showModal();

  $("#ttf").onsubmit = async function (e) {
    e.preventDefault();
    const transfer_id = crypto.randomUUID();
    const recipientWallet = $("#ttf select[name='wallet']").value;
    const amount = parseFloat($("#ttf input[name='amount']").value);

    if (!recipientWallet) {
      showToast("Please select a recipient wallet.", "error");
      return;
    }

    const recipient = allWallets.find(
      (wallet) => wallet.name === recipientWallet,
    );

    if (!recipient) {
      showToast("Recipient wallet not found.", "error");
      return;
    }

    if (isNaN(amount) || amount <= 0) {
      showToast("Amount must be a positive number.", "error");
      return;
    }

    const { data, error } = await supabase.rpc("create_transfer", {
      p_source_wallet_id: walletId,
      p_recipient_wallet_id: recipient.id,
      p_source_wallet_name: walletData.name,
      p_recipient_wallet_name: recipient.name,
      p_date: new Date().toISOString().split("T")[0],
      p_amount: amount,
      p_currency: walletData.currency,
      p_transfer_id: transfer_id,
    });

    if (error) {
      console.error("Error creating transfer:", error);
      showToast("Failed to create transfer.", "error");
      return;
    }

    $("#ttf").reset();
    dlg.close();
    startLoading($("#wallet-records"));
    startLoading($("#wallet-balance"));
    transactionData = await fetchTransactionData();
    walletData = await fetchWalletData();
    renderWallet($("#v-wallet"), walletData);
    renderTransactions($("tbody"), transactionData);
    stopLoading($("#wallet-records"));
    stopLoading($("#wallet-balance"));
    showToast("Money transferred successfully.", "success");
  };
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

  dlg.showModal();

  $("#etf").onsubmit = async function (e) {
    e.preventDefault();
    const today = new Date().toISOString().split("T")[0];
    const date = $("#etf input[name='date']").value;
    const description = $("#etf input[name='des']").value.trim();
    const category = $("#etf select[name='cat']").value;
    const amount = parseFloat($("#etf input[name='amount']").value);

    if (date > today) {
      showToast("Date cannot be in the future.", "error");
      return;
    }
    if (!description) {
      showToast("Description cannot be empty.", "error");
      return;
    }
    if (!category) {
      showToast("Category cannot be empty.", "error");
      return;
    }
    if (isNaN(amount) || amount <= 0) {
      showToast("Amount must be a positive number.", "error");
      return;
    }

    if (
      date === transaction.date &&
      description === transaction.description &&
      category === transaction.category &&
      amount === transaction.amount
    ) {
      $("#etf").reset();
      $("#etdlg").close();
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
      donutData = await cacheDonut();
      walletData = await fetchWalletData();
      transactionData = await fetchTransactionData();

      renderWallet($("#v-wallet"), walletData);
      renderDonut($("#wallet-donut"), donutData);
      renderTransactions($("tbody"), transactionData);
      stopLoading();
    } else if (category !== transaction.category || date !== transaction.date) {
      startLoading($("#wallet-records"));
      startLoading($("#wallet-donut"));
      clearDonutCache();
      donutData = await cacheDonut();
      transactionData = await fetchTransactionData();

      renderDonut($("#wallet-donut"), donutData);
      renderTransactions($("tbody"), transactionData);
      stopLoading($("#wallet-records"));
      stopLoading($("#wallet-donut"));
    } else {
      startLoading($("#wallet-records"));
      transactionData = await fetchTransactionData();
      renderTransactions($("tbody"), transactionData);
      stopLoading($("#wallet-records"));
    }
    showToast("Transaction updated successfully.", "success");
  };
}

// Delete Transaction Dialog
function deleteTransaction(transactionId, type = "Transaction") {
  const dlg = type === "Transfer" ? $("#dtdlg") : $("#drdlg");
  const warning = $(".warning", dlg);

  const tData = transactionData.transactions.find(
    (t) => t.id === transactionId,
  );

  let rName;
  for (const w of allWallets) {
    if (w.name === tData.alternate_wallet) {
      rName = w.name;
      break;
    }
  }

  if (type === "Transfer") {
    warning.textContent = `Delete this ${fmt(tData.amount)} transfer to ${rName}?`;
  } else {
    warning.textContent = `Delete "${tData.description}" (${tData.category}) transaction of ${fmt(tData.amount)}?`;
  }

  dlg.showModal();

  $("#drf").onsubmit = async function (e) {
    e.preventDefault();
    const { error } = await supabase.rpc("delete_transaction", {
      p_transaction_id: transactionId,
    });

    if (error) {
      showToast("Failed to delete transaction.", "error");
      return;
    }

    $("#drf").reset();
    dlg.close();

    startLoading();
    clearDonutCache();
    transactionData = await fetchTransactionData();
    donutData = await cacheDonut();
    walletData = await fetchWalletData();

    renderWallet($("#v-wallet"), walletData);
    renderDonut($("#wallet-donut"), donutData);
    renderTransactions($("tbody"), transactionData);
    stopLoading();
    showToast(`${type} deleted successfully.`, "success");
  };

  $("#dtf").onsubmit = async function (e) {
    e.preventDefault();
    const { error } = await supabase.rpc("delete_transfer", {
      p_transfer_id: tData.transfer_group_id,
    });

    if (error) {
      showToast("Failed to delete transfer.", "error");
      return;
    }

    $("#dtf").reset();
    dlg.close();

    startLoading();
    transactionData = await fetchTransactionData();
    walletData = await fetchWalletData();

    renderWallet($("#v-wallet"), walletData);
    renderTransactions($("tbody"), transactionData);
    stopLoading();
    showToast(`${type} deleted successfully.`, "success");
  };
}
