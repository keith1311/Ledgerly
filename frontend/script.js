import { supabase } from "./supabase.js";
let records = 100;
let hide = false;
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
  const pastMonth = date.setDate(date.getDate() - 30);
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
  let d = userdata.balance - pastTotal;
  const prev = pastTotal;
  let pc = 0;
  if (prev) {
    pc = (d / Math.abs(prev)) * 100;
  }
  const up = d >= 0;

  let sign = "−";
  if (up) {
    sign = "+";
  }
  let changeText;
  if (hide) {
    changeText = "••••••";
  } else {
    changeText =
      sign + fmt(Math.abs(d)) + " (" + Math.abs(pc).toFixed(1) + "%)";
  }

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
    balance: fb(T),
    chg: changeText,
  });
}

function renderWallets(host, wallets) {
  host.innerHTML = "";
  for (const w of wallets) {
    const c = tpl("t-wallet");
    bind(c, {
      name: w.name,
      type: "Current Account",
      bal: fb(w.balance, "MYR"),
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

function renderTransactions(host, tx) {}

/* ---- Functions ---- */
// Format a balance, but show dots if the user chose to hide balances
function fb(n, c) {
  if (hide) {
    return "••••••";
  }
  return fmt(n, c);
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
