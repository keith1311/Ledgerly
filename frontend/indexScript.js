import { supabase } from "./supabase.js";
let records = 100;
let P = 30;
let sortKey = "date";
let sortDirection = "desc";
let sortAutomationKey = "date";
let sortAutomationDirection = "asc";
const TODAY = new Date();

// our icon names -> Font Awesome names
const FA = { off: "eye-slash", up: "arrow-up", down: "arrow-down" };

// Temp Data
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

const walletData = [
  {
    id: "uuid-001",
    name: "Maybank",
    purpose: "Savings",
    balance: 5000.0,
    color: "#1E90FF",
    pin: true,
  },
  {
    id: "uuid-002",
    name: "Wise",
    balance: 1200.0,
    purpose: "Savings",
    color: "#9B59B6",
    pin: false,
  },
  {
    id: "uuid-003",
    name: "Cash",
    balance: 250.0,
    purpose: "Cash",
    color: "#2ECC71",
    pin: false,
  },
  {
    id: "uuid-004",
    name: "Touch 'n Go",
    balance: 850.0,
    purpose: "E-wallet",
    color: "#F39C12",
    pin: true,
  },
  {
    id: "uuid-005",
    name: "ETF",
    balance: 5000.0,
    purpose: "Investment",
    color: "#46f312",
    pin: false,
  },
];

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
const transactionData = {
  transactions: [
    {
      id: "uuid-001",
      wallet_name: "Maybank",
      category: "Income",
      amount: 4500.0,
      date: "2026-12-01",
      description: "Monthly salary",
      alternate_wallet: "",
    },
    {
      id: "uuid-002",
      wallet_name: "Wise",
      category: "Essential",
      amount: 85.5,
      date: "2026-12-03",
      description: "Groceries",
      alternate_wallet: "",
    },
    {
      id: "uuid-003",
      wallet_name: "Maybank",
      category: "Transfer In",
      amount: 25.0,
      date: "2026-12-05",
      description: "Lunch",
      alternate_wallet: "TNG",
    },
    {
      id: "uuid-004",
      wallet_name: "TNG",
      category: "Transfer Out",
      amount: 200.0,
      date: "2026-12-06",
      description: "Transfer to Wise",
      alternate_wallet: "Wise",
    },
  ],
  total: 1200,
};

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

const automationData = {
  automations: [
    {
      id: "uuid-001",
      wallet_name: "Maybank",
      category: "Income",
      amount: 4500.0,
      date: "2026-12-15",
      description: "Monthly salary",
      recipient_wallet: "",
      interval: "Monthly",
      value: 6,
      status: "Active",
    },
    {
      id: "uuid-002",
      wallet_name: "Maybank",
      category: "Bills",
      amount: 150.0,
      date: "2026-12-16",
      description: "Internet subscription",
      recipient_wallet: "",
      interval: "Monthly",
      value: 3,
      status: "Active",
    },
    {
      id: "uuid-003",
      wallet_name: "Maybank",
      category: "Transfer Out",
      amount: 300.0,
      date: "2026-12-30",
      description: "Yearly Car Savings",
      recipient_wallet: "Car Savings",
      interval: "Yearly",
      value: 1,
      status: "Active",
    },
    {
      id: "uuid-004",
      wallet_name: "Maybank",
      category: "Transfer Out",
      amount: 500.0,
      date: "2027-02-15",
      description: "Monthly savings",
      recipient_wallet: "GXBank",
      interval: "Monthly",
      value: 1,
      status: "Paused",
    },
    {
      id: "uuid-005",
      wallet_name: "GXBank",
      category: "Shopping",
      amount: 89.9,
      date: "2026-12-20",
      description: "Monthly subscription",
      recipient_wallet: "",
      interval: "Monthly",
      value: 1,
      status: "Paused",
    },
  ],
  total: 5.0,
};

/* ---- Page Process ---- */
if (!location.hash) {
  location.hash = "home";
}
function navigate() {
  const page = window.location.hash.slice(1);

  $("#v-home").hidden = page !== "home";
  $("#v-wallets").hidden = page !== "wallets";
  $("#v-settings").hidden = page !== "settings";
  $("#v-automations").hidden = page !== "automations";

  for (const a of $$(".nav[data-n]")) {
    a.classList.toggle("on", a.dataset.n === page);
  }

  if (page === "home") {
    renderProfile(headerData.userdata);
    renderHeader(headerData.userdata, headerData.pastTotal);
    renderWallets($("#home-wallets"), walletData);
    renderDonut($("#home-donut"), donutData);
    renderTransactionsTable($("#home-records"), walletData, CAT);
    renderTransactions($("tbody"), transactionData);
  } else if (page === "wallets") {
    renderProfile(headerData.userdata);
    renderWallets($("#all-wallets"), walletData);
  } else if (page === "settings") {
    renderProfile(headerData.userdata);
  } else if (page === "automations") {
    renderProfile(headerData.userdata);
    renderAutomationTable();
    renderAutomations($("#all-automations tbody"), automationData);
  }
}

navigate();
window.addEventListener("hashchange", navigate);

reload();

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

const main = $("#main");
const menu = $("#menu");
const tip = $("#tip");

/* ---- Fetch data ---- */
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

async function fetchTransactions() {
  const { tx, txError } = await supabase
    .from("transactions")
    .select("*")
    .limit(records)
    .order("date", {
      ascending: false,
    });
  if (txError) {
    console.error("Error fetching transactions:", txError);
    return [];
  }
  return tx;
}

// Filter Records

async function fetchFilterRecords(
  tags,
  wallet,
  type,
  category,
  startDate,
  endDate,
) {
  let query = supabase.from("transactions").select(
    `
      *,
      wallets (
        name
      )
    `,
  );

  // Filter by transaction description / tags
  if (tags) {
    query = query.ilike("tags", `%${tags}%`);
  }

  // Filter by wallet name through the relationship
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
  const { data, error, count } = await query.order("date", {
    ascending: false,
  });

  if (error) {
    console.error("Error fetching filtered records:", error);
    return null;
  }

  return data;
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

function renderProfile(userdata) {
  $("#profile-avatar").textContent =
    userdata.name.charAt(0) + userdata.name.split(" ")[1].charAt(0);
  $("#profile-name").textContent = userdata.name;
  $("#profile-wallets").textContent = userdata.wallet;
}

function renderWallets(host, wallets) {
  host.innerHTML = "";
  for (const w of wallets) {
    const c = tpl("t-wallet");
    bind(c, {
      name: w.name,
      purpose: "Savings",
      bal: fmt(w.balance, "MYR"),
      cur: "MYR",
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
  host.onclick = function (e) {
    const more = e.target.closest("[data-act='more']");
    if (more) {
      records += 100;
      renderTransactions($("tbody", transactionData));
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
        const result = await fetchFilterRecords(
          filters.q,
          filters.wallet,
          filters.type,
          filters.category,
          filters.startDate,
          filters.endDate,
        );

        if (result && currentFilterId === latestFilterId) {
          renderTransactions(host, result);
        }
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

function renderTransactions(host, tx) {
  host.innerHTML = "";
  const data = tx.transactions;
  const count = data.length;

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
    if (t.alternate_wallet === "" || t.alternate_wallet === null) {
      alternateWallet = "";
    } else if (t.category === "Transfer Out") {
      alternateWallet = `&nbsp;<i class="fa-solid fa-arrow-right"></i> ${t.alternate_wallet}`;
    } else if (t.category === "Transfer In") {
      alternateWallet = `&nbsp;<i class="fa-solid fa-arrow-left"></i> ${t.alternate_wallet}`;
    }

    $("#wallet2", r).innerHTML = alternateWallet;

    bind(r, {
      id: t.id,
      date: fd(t.date),
      desc: t.description,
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

    r.onclick = function () {
      editTransaction(t.id);
    };

    host.appendChild(r);
  }

  // Update the record count
  let shownText = "";
  if (data.length > 0) {
    shownText = "Showing " + count + " of " + tx.total;
  }

  bind($("#home-records"), {
    count: count + " records",
    shown: shownText,
  });
}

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

function renderAutomations(host, automationData) {
  host.innerHTML = "";
  const data = automationData.automations;
  const count = data.length;
  let active = 0;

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
    if (t.recipient_wallet === "" || t.recipient_wallet === null) {
      recipientWallet = "";
    } else {
      recipientWallet = `&nbsp;<i class="fa-solid fa-arrow-right"></i> ${t.recipient_wallet}`;
    }
    $("#wallet2", r).innerHTML = recipientWallet;

    let statusIcon = "";
    if (t.status === "Paused") {
      statusIcon = `<i class="fa-solid fa-circle-play"></i>`;
    } else if (t.status === "Active") {
      statusIcon = `<i class="fa-solid fa-circle-pause"></i>`;
    }

    $("[data-bind='status']", r).innerHTML = statusIcon;

    bind(r, {
      id: t.id,
      date: fd(t.date),
      desc: t.description,
      cat: t.category,
      wallet: t.wallet_name,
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
    $("[data-bind='status']", r).onclick = function (e) {
      e.stopPropagation();
      let newStatus;
      for (const automation of automationData.automations) {
        if (automation.id === t.id) {
          newStatus = automation.status === "Active" ? "Paused" : "Active";
          automation.status = newStatus;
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
      renderDonut(host, donutData);
    }
  };
}

/* ---- Functions ---- */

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

let toastTimeout;
let toastReplaceTimeout;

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
});

// Create Wallet Dialog
function createW() {
  const dlg = $("#cdlg");
  dlg.showModal();

  // Color Picker Synchronization
  const hexInput = $("#ccolorHex");
  const colorInput = $("#ccolorPicker");

  console.log(hexInput, colorInput);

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
}

// Edit Wallet Dialog
function editW(walletId) {
  const dlg = $("#edlg");
  for (const w of walletData) {
    if (w.id === walletId) {
      $("#ewf input[name='name']").value = w.name;
      $("#ewf input[name='purpose']").value = w.purpose;
      $("#ewf input[name='colorHex']").value = w.color;
      $("#ewf input[name='colorPicker']").value = w.color;
      $("#ewf select[name='cur']").value = "MYR";
      break;
    }
  }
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
  } else {
    warning.textContent = `Delete "${tData.description}" (${tData.category}) transaction of ${fmt(tData.amount)}?`;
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
    $("#cf select[name='wallet']").add(new Option(w.name, w.name));
    $("#cf select[name='recipient']").add(new Option(w.name, w.name));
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
    $("#ef select[name='wallet']").add(new Option(w.name, w.name));
    $("#ef select[name='recipient']").add(new Option(w.name, w.name));
  }

  if (automation.category === "Transfer Out") {
    $("#ef select[name='recipient']").hidden = false;
  } else {
    $("#ef select[name='recipient']").hidden = true;
  }

  select.addEventListener("change", function () {
    const recipient = $('[name="recipient"]', $("#ef"));

    if (select.value === "Transfer") {
      recipient.hidden = false;
    } else {
      recipient.hidden = true;
    }
  });

  let intervalValue;
  if (automation.interval === "Daily") {
    intervalValue = "day";
  } else if (automation.interval === "Weekly") {
    intervalValue = "week";
  } else if (automation.interval === "Monthly") {
    intervalValue = "month";
  } else if (automation.interval === "Yearly") {
    intervalValue = "year";
  }

  let categoryValue;
  if (automation.category === "Transfer Out") {
    categoryValue = "Transfer";
  } else {
    categoryValue = automation.category;
  }

  $("#ef input[name='date']").value = automation.date;
  $("#ef input[name='des']").value = automation.description;
  $("#ef select[name='cat']").value = categoryValue;
  $("#ef select[name='wallet']").value = automation.wallet_name;
  $("#ef select[name='interval-unit']").value = intervalValue;
  $("#ef input[name='interval-value']").value = automation.value;
  $("#ef input[name='amount']").value = automation.amount;

  if (automation.recipient_wallet) {
    $("#ef select[name='recipient']").value = automation.recipient_wallet;
  }

  $("#delete-automation-btn").onclick = function () {
    $("#ef").reset();
    dlg.close();
    deleteAutomation(automationId);
  };

  dlg.showModal();
}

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
}
