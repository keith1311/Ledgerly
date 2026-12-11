import { supabase } from "./supabase.js";
let records = 100;
let P = 30;
let sortKey = "date";
let sortDirection = "desc";

// Set the return URL for the "Back" button on the wallet page
function setBackButtonUrl() {
  const urlParams = new URLSearchParams(window.location.search);
  const fromPage = urlParams.get("from");
  let value;
  if (fromPage === "home") {
    value = "Home";
  } else if (fromPage === "wallets") {
    value = "Wallets";
  }

  $("#back").href = "index.html#" + fromPage;
  $("#back").innerHTML =
    '<span class="ic"><i class="fa-solid fa-arrow-left"></i></span>' + value;
}

setBackButtonUrl();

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

/* ---- Render data ---- */
function renderHeader(host, data) {
  bind(host, {
    wname: data.wname,
    wbal: fmt(data.balance, data.currency),
    wmeta: data.purpose + " · " + data.currency,
  });

  $("#v-wallet .wi").style.cssText =
    "background:" + data.color + "22;color:" + data.color;

  $("#profile-avatar").textContent =
    data.name.charAt(0) + data.name.split(" ")[1].charAt(0);
  $("#profile-name").textContent = data.name;
  $("#profile-wallets").textContent = data.wallet;
}

const data = {
  wname: "Maybank",
  purpose: "Savings",
  balance: 5000.0,
  currency: "MYR",
  color: "#1E90FF",
  name: "Keith Low",
  wallet: "4 wallets",
};

renderHeader($("#v-wallet"), data);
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

const donutData = {
  categories: [
    ["Food", 450.0],
    ["Transport", 120.0],
    ["Shopping", 300.0],
    ["Entertainment", 80.0],
    ["Bills", 250.0],
  ],
  total: 1200.0,
  income: 2000.0,
  expenses: 1200.0,
};

renderDonut($("#wallet-donut"), donutData);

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
  // Show mroe records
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

const transactionData = {
  transactions: [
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
  ],
  total: 1200,
};

renderTransactionsTable($("#wallet-records"), CAT);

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
  let count = data.length;

  for (const t of data) {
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

  // Update the record count
  let shownText = "";
  if (data.length > 0) {
    shownText = "Showing " + count + " of " + tx.total;
  }

  bind($("#wallet-records"), {
    count: count + " records",
    shown: shownText,
  });
}

renderTransactions($("tbody"), transactionData);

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
