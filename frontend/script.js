import { supabase } from "./supabase.js";
let records = 100;
let P = 30;
/* ---- Helpers ---- */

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

// our icon names -> Font Awesome names
const FA = { off: "eye-slash", up: "arrow-up", down: "arrow-down" };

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

const main = $("#main");
const menu = $("#menu");
const tip = $("#tip");

/* ---- Fetch data ---- */
const TODAY = new Date();

async function fetchUser() {
  const { user, error } = await supabase.auth.getUser();
  if (error) {
    console.error("Error fetching user:", error);
    return null;
  }
  return user;
}

async function fetchWallet() {
  const { wallets, error } = await supabase.from("wallets").select("*");
  if (error) {
    console.error("Error fetching wallets:", error);
    return [];
  }
  return wallets;
}

async function fetchTransactions(amt) {
  const { tx, txError } = await supabase
    .from("transactions")
    .select("*")
    .limit(amt);
  if (txError) {
    console.error("Error fetching transactions:", txError);
    return [];
  }
  return tx;
}

async function fetchDonutData(days) {
  const date = new Date();

  const daysSinceMonday = (date.getDay() + 6) % 7;
  const initialDate = date.setDate(date.getDate() - daysSinceMonday);
  const endDate = date.setDate(initialDate.getDate() + 7);

  const month = date.getMonth() + 1;

  const year = date.getFullYear();

  if (days === 1) {
    const { donutData, error } = await supabase.rpc("get_daily_summary", {
      selected_date: date,
    });

    if (error) {
      console.error("Error fetching donut data:", error);
      return [];
    }
  } else if (days === 7) {
    const { donutData, error } = await supabase.rpc("get_weekly_summary", {
      initial_date: initialDate,
      end_date: endDate,
    });

    if (error) {
      console.error("Error fetching donut data:", error);
      return [];
    }
  } else if (days === 30) {
    const { donutData, error } = await supabase.rpc("get_monthly_summary", {
      selected_month: month,
      selected_year: year,
    });

    if (error) {
      console.error("Error fetching donut data:", error);
      return [];
    }
  } else if (days === 365) {
    const { donutData, error } = await supabase.rpc("get_yearly_summary", {
      selected_year: year,
    });

    if (error) {
      console.error("Error fetching donut data:", error);
      return [];
    }
  }
  return donutData;
}

async function fetchUserdata() {
  const date = new Date();
  const pastMonth = new Date(date.setDate(date.getDate() - 30))
    .toISOString()
    .split("T")[0];
  const user = await fetchUser();
  const id = user?.id;
  if (!id) {
    console.error("User ID not found.");
    return null;
  }
  const { userdata, error } = await supabase
    .from("users")
    .select("*")
    .eq("user_id", id)
    .single();
  const pastTotal = await supabase.rpc("get_historical_total", {
    month: pastMonth,
    user_id: id,
  });

  if (error) {
    console.error("Error fetching user data:", error);
    return null;
  }

  return { userdata, pastTotal };
}

/* ---- Render data ---- */
function renderHeader(userdata, pastTotal) {
  let d = userdata.balance - pastTotal.total;
  const prev = pastTotal.total;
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

  $("#profile-avatar").textContent =
    userdata.name.charAt(0) + userdata.name.split(" ")[1].charAt(0);
  $("#profile-name").textContent = userdata.name;
  $("#profile-wallets").textContent = userdata.wallet;

  bind($("#v-home"), {
    today: TODAY.toLocaleDateString("en-MY", {
      weekday: "long",
      day: "numeric",
      month: "long",
    }),
    balance: fmt(userdata.balance, "MYR"),
    chg: changeText,
  });
}

const headerData = {
  userdata: {
    user_id: "uuid-001",
    name: "Keith Low",
    balance: 15000,
    wallet: "4 wallets",
  },

  pastTotal: {
    total: 15000,
  },
};

renderHeader(headerData.userdata, headerData.pastTotal);

function renderWallets(host, wallets) {
  host.innerHTML = "";
  for (const w of wallets) {
    const c = tpl("t-wallet");
    bind(c, {
      name: w.name,
      type: "Current Account",
      bal: fmt(w.balance, "MYR"),
      cur: "MYR",
    });
    $(".st", c).href = "#wallet-" + w.id;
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
}

const walletData = [
  {
    id: "uuid-001",
    name: "Maybank",
    balance: 5000.0,
    color: "#1E90FF",
  },
  {
    id: "uuid-002",
    name: "Wise",
    balance: 1200.0,
    color: "#9B59B6",
  },
  {
    id: "uuid-003",
    name: "Cash",
    balance: 250.0,
    color: "#2ECC71",
  },
  {
    id: "uuid-004",
    name: "Touch 'n Go",
    balance: 850.0,
    color: "#F39C12",
  },
  {
    id: "uuid-005",
    name: "ETF",
    balance: 5000.0,
    color: "#46f312",
  },
];

renderWallets($("#home-wallets"), walletData);

function renderTransactionsTable(host) {
  host.innerHTML = "";
  const table = tpl("t-records");
  host.appendChild(table);
}

renderTransactionsTable($("#home-records"));

function renderTransactions(host, tx) {
  host.innerHTML = "";
  for (const t of tx) {
    const r = tpl("t-row");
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

    bind(r, {
      id: t.id,
      date: fd(t.date),
      desc: t.tags,
      cat: t.category,
      wallet: t.wallet_name,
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
    host.appendChild(r);
  }
}

const CAT = {
  Income: "#2ECC71",
  Essential: "#F39C12",
  Food: "#E67E22",
  Transport: "#3498DB",
  Shopping: "#9B59B6",
  Entertainment: "#E74C3C",
  Bills: "#34495E",
  "Transfer In": "#1ABC9C",
  "Transfer Out": "#F1C40F",
};
const transactionData = [
  {
    id: "uuid-001",
    wallet_name: "Maybank",
    category: "Income",
    amount: 4500.0,
    date: "2026-12-01",
    tags: "Monthly salary",
  },
  {
    id: "uuid-002",
    wallet_name: "Wise",
    category: "Essential",
    amount: 85.5,
    date: "2026-12-03",
    tags: "Groceries",
  },
  {
    id: "uuid-003",
    wallet_name: "Maybank",
    category: "Food",
    amount: 25.0,
    date: "2026-12-05",
    tags: "Lunch",
  },
  {
    id: "uuid-004",
    wallet_name: "TNG",
    category: "Transfer Out",
    amount: 200.0,
    date: "2026-12-06",
    tags: "Transfer to Wise",
  },
];

renderTransactions($("tbody"), transactionData);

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
  host.onclick = function (e) {
    const b = e.target.closest(".seg button");
    if (b) {
      P = Number(b.dataset.d);
      if (host === $("#wallet-donut")) {
        document.getElementById("income-title").textContent =
          "Income, " + LBL[P];
        document.getElementById("expenses-title").textContent =
          "Expenses, " + LBL[P];
      }
      renderDonut(host, donutData);
    }
  };
}

const donutData = {
  categories: [
    ["Food", 450.0],
    ["Transport", 120.0],
    ["Shopping", 300.0],
    ["Entertainment", 80.0],
    ["Bills", 250.0],
  ],
  total: 1200.0,
};
renderDonut($("#home-donut"), donutData);

/* ---- Functions ---- */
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

// Global Action
document.addEventListener("click", function (e) {
  const actElement = e.target.closest("[data-act]");
  let a;
  if (actElement) {
    a = actElement.dataset.act;
  }
  if (a === "new") {
    editW();
  }
});
