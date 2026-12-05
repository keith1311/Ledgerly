/* =====================================================================
   Tally – JavaScript only loads data and fills the HTML structure above.
   1 helpers · 2 sample data · 3 state & formatters · 4 components
   5 views · 6 wallet dialog · 7 routing & loading · 8 theme / shell
   ===================================================================== */

/* ---- 1. helpers ---- */
const $ = (s, r = document) => r.querySelector(s),
  $$ = (s, r = document) => [...r.querySelectorAll(s)];
const tpl = (id) => $("#" + id).content.cloneNode(true); // clone a <template>
const bind = (root, m) => {
  for (const k in m)
    $$(`[data-bind="${k}"]`, root).forEach((e) => (e.textContent = m[k]));
};
const FA = { off: "eye-slash", up: "arrow-up", down: "arrow-down" }; // our icon names -> Font Awesome names
const icon = (el, n) => {
  const s = $(".ic", el);
  if (s) s.innerHTML = `<i class="fa-solid fa-${FA[n] || n}"></i>`;
}; // swap an icon
const main = $("#main"),
  menu = $("#menu"),
  tip = $("#tip");

/* ---- 2. sample data (replace with a real fetch later) ---- */
const TODAY = new Date(),
  RATE = { MYR: 1, USD: 4.4, SGD: 3.3 };
const CAT = {
  Food: "#d9a25e",
  Transport: "#6aa3d9",
  Shopping: "#b08ad9",
  Bills: "#5fb8b0",
  Health: "#d97f9a",
  Leisure: "#9aa86a",
  Salary: "#3ecf8e",
  Interest: "#3ecf8e",
};
const DESC = {
  Food: ["Village Grocer", "Nasi kandar", "Kopitiam breakfast", "GrabFood"],
  Transport: ["Touch ’n Go reload", "Petrol", "Grab ride", "LRT fare"],
  Shopping: ["Shopee order", "Uniqlo", "Popular Bookstore"],
  Bills: [
    "TNB electricity",
    "Unifi broadband",
    "Maxis postpaid",
    "Air Selangor",
  ],
  Health: ["Guardian pharmacy", "Clinic visit"],
  Leisure: ["TGV Cinemas", "Spotify", "Steam"],
};
const RNG = {
  Food: [8, 70],
  Transport: [5, 90],
  Shopping: [30, 300],
  Bills: [60, 280],
  Health: [20, 150],
  Leisure: [15, 90],
};
const wallets = [
  {
    id: "w1",
    name: "Maybank Everyday",
    type: "Current account",
    cur: "MYR",
    color: "#3ecf8e",
    bal: 12480.55,
  },
  {
    id: "w2",
    name: "Emergency Fund",
    type: "Savings",
    cur: "MYR",
    color: "#6aa3d9",
    bal: 24500,
  },
  {
    id: "w3",
    name: "Touch ’n Go",
    type: "E-wallet",
    cur: "MYR",
    color: "#d9a25e",
    bal: 215.4,
  },
  {
    id: "w4",
    name: "Wise USD",
    type: "Multi-currency",
    cur: "USD",
    color: "#b08ad9",
    bal: 1840,
  },
];
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
  pick = (a) => a[Math.floor(rnd() * a.length)];
const iso = (d) =>
  d.getFullYear() +
  "-" +
  String(d.getMonth() + 1).padStart(2, "0") +
  "-" +
  String(d.getDate()).padStart(2, "0");
const tx = [];
for (let d = 0; d < 400; d++) {
  const dt = new Date(TODAY);
  dt.setDate(dt.getDate() - d);
  const ds = iso(dt);
  const add = (w, cat, amt) =>
    tx.push({
      date: ds,
      desc: pick(DESC[cat]),
      cat,
      w,
      type: "expense",
      amt: +amt.toFixed(2),
    });
  const n = d === 0 ? 2 : rnd() < 0.8 ? 1 + (rnd() < 0.35) : 0;
  for (let k = 0; k < n; k++) {
    const c = pick([
        "Food",
        "Food",
        "Food",
        "Transport",
        "Transport",
        "Shopping",
        "Bills",
        "Health",
        "Leisure",
      ]),
      [a, b] = RNG[c];
    let amt = a + rnd() * (b - a),
      w = c === "Bills" ? "w1" : pick(["w1", "w3"]);
    if ((c === "Shopping" || c === "Leisure") && rnd() < 0.4) {
      w = "w4";
      amt /= 4.4;
    }
    add(w, c, amt);
  }
  if (dt.getDate() === 25)
    tx.push({
      date: ds,
      desc: "Salary – Acme Sdn Bhd",
      cat: "Salary",
      w: "w1",
      type: "income",
      amt: 6800,
    });
  if (dt.getDate() === 1)
    tx.push({
      date: ds,
      desc: "Savings interest",
      cat: "Interest",
      w: "w2",
      type: "income",
      amt: 24.5,
    });
  if (dt.getDate() === 12 && rnd() < 0.6)
    tx.push({
      date: ds,
      desc: "Client invoice",
      cat: "Freelance",
      w: "w4",
      type: "income",
      amt: Math.round(450 + rnd() * 450),
    });
}

/* ---- 3. state & formatters ---- */
const REAL = { wallets, tx }; // loaded data
const PH = {
  // placeholder data shown under the skeleton
  wallets: wallets.map((w) => ({
    ...w,
    name: "Wallet name",
    type: "Account type",
    bal: 0,
    color: "transparent",
  })),
  tx: Array(8).fill({
    date: "2026-01-01",
    desc: "Description placeholder",
    cat: "Food",
    w: "w1",
    type: "expense",
    amt: 0,
  }),
};
let DB = PH,
  hide = false,
  nid = 5;
const W = (id) => DB.wallets.find((w) => w.id === id),
  rate = (id) => RATE[W(id).cur];
const fmt = (n, c = "MYR") =>
  new Intl.NumberFormat("en-MY", {
    style: "currency",
    currency: c,
  }).format(n);
const fb = (n, c) => (hide ? "••••••" : fmt(n, c)); // balance, respects "hide"
const fd = (s) =>
  new Date(s + "T00:00").toLocaleDateString("en-MY", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
const since = (days) => {
  const d = new Date(TODAY);
  d.setDate(d.getDate() - days + 1);
  return iso(d);
};
const total = () => DB.wallets.reduce((s, w) => s + w.bal * RATE[w.cur], 0);
const net = (days) =>
  DB.tx
    .filter((t) => t.date >= since(days))
    .reduce(
      (s, t) => s + (t.type === "income" ? 1 : -1) * t.amt * rate(t.w),
      0,
    );

/* ---- 4. components ---- */
function closeMenu() {
  menu.hidden = true;
}
function openMenu(btn, items) {
  menu.replaceChildren(
    ...items.map(([label, fn]) => {
      const b = document.createElement("button");
      b.textContent = label;
      b.onclick = fn;
      return b;
    }),
  );
  const r = btn.getBoundingClientRect();
  menu.style.top = r.bottom + 4 + "px";
  menu.style.left = Math.min(r.right - 160, innerWidth - 176) + "px";
  menu.hidden = false;
}
function showTip(e, name, val) {
  $("#tn").textContent = name;
  $("#tv").textContent = val;
  tip.hidden = false;
  tip.style.left = Math.min(e.clientX + 14, innerWidth - 170) + "px";
  tip.style.top = e.clientY + 14 + "px";
}

/* wallet cards -> host element */
function fillWallets(host, list) {
  host.replaceChildren(
    ...list.map((w) => {
      const c = tpl("t-wallet"),
        go = () => (location.hash = "wallet-" + w.id);
      bind(c, {
        name: w.name,
        type: w.type,
        bal: fb(w.bal, w.cur),
        cur: w.cur,
      });
      $(".st", c).href = "#wallet-" + w.id;
      $(".st", c).setAttribute("aria-label", "Open " + w.name);
      $(".wi", c).style.cssText = `background:${w.color}22;color:${w.color}`;
      $(".kb", c).onclick = (e) => {
        e.stopPropagation();
        openMenu(e.currentTarget, [
          ["Edit wallet", () => editW(w.id)],
          ["Delete wallet", () => deleteW(w.id)],
        ]);
      };
      return c;
    }),
  );
}

/* spending donut -> host element. cur = wallet currency, or omit to convert everything to MYR */
function mountDonut(host, get, cur) {
  let P = 30;
  const LBL = {
      1: "Today",
      7: "Last 7 days",
      30: "Last 30 days",
      365: "Last 12 months",
    },
    f = (v) => fmt(v, cur || "MYR");
  host.replaceChildren(tpl("t-donut"));
  const dw = $(".dnw", host),
    svg = $("svg", dw),
    lg = $(".lg", host),
    none = $("[data-nodata]", host);
  function draw() {
    const m = {};
    get()
      .filter((t) => t.type === "expense" && t.date >= since(P))
      .forEach(
        (t) => (m[t.cat] = (m[t.cat] || 0) + t.amt * (cur ? 1 : rate(t.w))),
      );
    const e =
      DB === PH
        ? ["Food", "Transport", "Shopping", "Bills", "Health"].map((c) => [
            c,
            1,
          ])
        : Object.entries(m).sort((a, b) => b[1] - a[1]);
    const T = e.reduce((s, x) => s + x[1], 0),
      C = 2 * Math.PI * 88;
    let cum = 0;
    $$(".seg button", host).forEach((b) =>
      b.classList.toggle("on", +b.dataset.d === P),
    );
    bind(host, { period: LBL[P], spent: f(T) });
    svg.innerHTML =
      '<circle cx="120" cy="120" r="88" stroke="var(--s2)"/>' +
      e
        .map(([c, v], i) => {
          const L = (v / T) * C,
            s = `<circle data-i="${i}" cx="120" cy="120" r="88" stroke="${CAT[c]}" stroke-dasharray="${Math.max(L - 2, 0.5)} ${C}" stroke-dashoffset="${-cum}"/>`;
          cum += L;
          return s;
        })
        .join("");
    lg.replaceChildren(
      ...e.map(([c, v], i) => {
        const r = tpl("t-leg");
        $("div", r).dataset.i = i;
        $("i", r).style.background = CAT[c];
        bind(r, {
          name: c,
          amt: f(v),
          pct: ((v / T) * 100).toFixed(1) + "%",
        });
        return r;
      }),
    );
    none.hidden = e.length > 0;
    const hl = (i) => {
      dw.classList.toggle("hv", i != null);
      $$("circle[data-i]", dw).forEach((c) =>
        c.classList.toggle("hi", +c.dataset.i === i),
      );
      $$(".lg div", host).forEach((d) =>
        d.classList.toggle("hi", +d.dataset.i === i),
      );
    };
    $$("[data-i]", host).forEach((el) => {
      el.onmouseenter = () => hl(+el.dataset.i);
      el.onmouseleave = () => {
        hl(null);
        tip.hidden = true;
      };
      if (el.tagName === "circle")
        el.onmousemove = (ev) => {
          const [c, v] = e[+el.dataset.i];
          showTip(ev, c, `${f(v)} · ${((v / T) * 100).toFixed(1)}%`);
        };
    });
  }
  host.onclick = (e) => {
    const b = e.target.closest(".seg button");
    if (b) {
      P = +b.dataset.d;

      document.getElementById("income-title").textContent = `Income, ${LBL[P]}`;

      document.getElementById("expenses-title").textContent =
        `Expenses, ${LBL[P]}`;
      draw();
    }
  };
  draw();
}

/* records card (search, filters, sort, load more) -> host element */
function mountRecords(host, get, o = {}) {
  const S = {
    q: "",
    w: "",
    t: "",
    c: "",
    from: "",
    to: "",
    key: "date",
    dir: -1,
    n: 12,
  };
  host.replaceChildren(tpl("t-records"));
  const f = (k) => $(`[data-f="${k}"]`, host),
    body = $("tbody", host),
    more = $("[data-act=more]", host);
  if (o.noWallet) f("w").remove();
  else f("w").append(...DB.wallets.map((w) => new Option(w.name, w.id)));
  f("c").append(...Object.keys(CAT).map((c) => new Option(c)));

  const row = (t) => {
    const r = tpl("t-row"),
      inc = t.type === "income",
      w = W(t.w) || DB.wallets[0],
      ty = $(".ty", r);
    bind(r, {
      date: fd(t.date),
      desc: t.desc,
      cat: t.cat,
      wallet: w.name,
      type: inc ? "Income" : "Expense",
      amt: (inc ? "+" : "−") + fmt(t.amt, w.cur),
    });
    $(".dot", r).style.background = CAT[t.cat];
    $("td.n", r).classList.toggle("g", inc);
    ty.classList.add(inc ? "i" : "e");
    icon(ty, inc ? "up" : "down");
    return r;
  };
  function draw() {
    const L = get().filter(
      (t) =>
        (!S.q || t.desc.toLowerCase().includes(S.q)) &&
        (!S.w || t.w === S.w) &&
        (!S.t || t.type === S.t) &&
        (!S.c || t.cat === S.c) &&
        (!S.from || t.date >= S.from) &&
        (!S.to || t.date <= S.to),
    );
    L.sort((a, b) =>
      S.key === "date"
        ? S.dir * (a.date < b.date ? -1 : a.date > b.date ? 1 : 0)
        : S.dir * (a.amt * rate(a.w) - b.amt * rate(b.w)),
    );
    $$("th button", host).forEach((b) => {
      const on = b.dataset.k === S.key;
      b.classList.toggle("on", on);
      on ? (b.dataset.dir = S.dir) : delete b.dataset.dir;
    });
    bind(host, {
      count: L.length + " records",
      shown: L.length
        ? `Showing ${Math.min(S.n, L.length)} of ${L.length}`
        : "",
    });
    body.replaceChildren(
      ...(L.length ? L.slice(0, S.n).map(row) : [tpl("t-empty")]),
    );
    more.hidden = S.n >= L.length;
  }
  host.oninput = (e) => {
    const k = e.target.dataset.f;
    if (k) {
      S[k] = k === "q" ? e.target.value.toLowerCase().trim() : e.target.value;
      S.n = 12;
      draw();
    }
  };
  host.onclick = (e) => {
    const th = e.target.closest("th button"),
      act = e.target.closest("[data-act]")?.dataset.act;
    if (th) {
      S.dir = S.key === th.dataset.k ? -S.dir : -1;
      S.key = th.dataset.k;
      draw();
    }
    if (act === "more") {
      S.n += 12;
      draw();
    }
    if (act === "clear") {
      Object.assign(S, {
        q: "",
        w: "",
        t: "",
        c: "",
        from: "",
        to: "",
        n: 12,
      });
      $$(".fl input,.fl select", host).forEach((x) => (x.value = ""));
      draw();
    }
  };
  draw();
}

/* ---- 5. views: each fills its <section> in the HTML ---- */
const R = {
  home() {
    const T = total(),
      d = net(30),
      prev = T - d,
      pc = prev ? (d / Math.abs(prev)) * 100 : 0,
      up = d >= 0;
    bind($("#v-home"), {
      today: TODAY.toLocaleDateString("en-MY", {
        weekday: "long",
        day: "numeric",
        month: "long",
      }),
      balance: fb(T),
      chg: hide
        ? "••••••"
        : `${up ? "+" : "−"}${fmt(Math.abs(d))} (${Math.abs(pc).toFixed(1)}%)`,
    });
    const c = $("#home-chg");
    c.className = "chg " + (up ? "g" : "r");
    icon(c, up ? "up" : "down");
    fillWallets($("#home-wallets"), DB.wallets);
    mountDonut($("#home-donut"), () => DB.tx);
    mountRecords($("#home-records"), () => DB.tx);
  },
  wallets() {
    bind($("#v-wallets"), { wcount: DB.wallets.length + " active" });
    fillWallets($("#all-wallets"), DB.wallets);
  },
  wallet(id) {
    const w = W(id) || DB.wallets[0],
      m = DB.tx.filter((t) => t.w === w.id && t.date >= since(30));
    const sum = (type) =>
      m.filter((t) => t.type === type).reduce((s, t) => s + t.amt, 0);
    bind($("#v-wallet"), {
      wname: w.name,
      wmeta: `${w.type} · ${w.cur}`,
      wbal: fb(w.bal, w.cur),
      winc: hide ? "••••" : "+" + fmt(sum("income"), w.cur),
      wexp: hide ? "••••" : "−" + fmt(sum("expense"), w.cur),
    });
    $("#v-wallet .wi").style.cssText =
      `background:${w.color}22;color:${w.color}`;
    $("#edit-wallet").onclick = () => editW(w.id);
    const mine = () => DB.tx.filter((t) => t.w === w.id);
    mountDonut($("#wallet-donut"), mine, w.cur);
    mountRecords($("#wallet-records"), mine, { noWallet: true });
  },
  settings() {
    const b = $("#hb");
    b.textContent = hide ? "Show" : "Hide";
    b.onclick = () => {
      hide = !hide;
      paint();
    };
  },
};

/* ---- 6. wallet dialog (create / edit) ---- */
let editing = null;
function editW(id) {
  if (DB !== REAL) return; // ignore while loading
  const E = $("#wf").elements;
  editing = id ? REAL.wallets.find((w) => w.id === id) : null;
  $("#dt").textContent = id ? "Edit wallet" : "Create wallet";
  E.name.value = id ? editing.name : "";
  E.type.value = id ? editing.type : "Current account";
  E.cur.value = id ? editing.cur : "MYR";
  E.bal.value = 0;
  $("#ob").hidden = !!id;
  $("#dlg").showModal();
  E.name.focus();
}
$("#wf").addEventListener("submit", (e) => {
  if (e.submitter.value !== "ok") return;
  const E = e.target.elements,
    v = {
      name: E.name.value.trim(),
      type: E.type.value,
      cur: E.cur.value,
    };
  if (editing) Object.assign(editing, v);
  else {
    const cols = ["#e5655f", "#5fb8b0", "#d97f9a", "#9aa86a"];
    REAL.wallets.push({
      id: "w" + nid++,
      ...v,
      color: cols[REAL.wallets.length % 4],
      bal: +E.bal.value || 0,
    });
  }
  setTimeout(paint);
});

/* ---- 7. routing & loading ---- */
function where() {
  // hash -> [view, wallet id]
  const h = location.hash.slice(1) || "home",
    m = h.match(/^wallet-(\w+)$/);
  return m && REAL.wallets.some((w) => w.id === m[1])
    ? ["wallet", m[1]]
    : ["wallets", "settings"].includes(h)
      ? [h]
      : ["home"];
}
function paint() {
  // (re)render the current view from DB
  closeMenu();
  const [v, id] = where();
  $$(".view").forEach((s) => (s.hidden = s.id !== "v-" + v));
  main.classList.toggle("fit", v === "home" || v === "wallet");
  $$(".nav[data-n]").forEach((a) =>
    a.classList.toggle("on", a.dataset.n === (v === "wallet" ? "wallets" : v)),
  );
  R[v](id);
  $$("[data-act=eye]").forEach((b) => icon(b, hide ? "off" : "eye"));
}
let rt = 0,
  first = true;
const fetchData = () => new Promise((r) => setTimeout(r, first ? 1300 : 500)); // stand-in for a real request
function route() {
  // show skeleton, then real data
  const t = ++rt;
  DB = PH;
  main.classList.add("loading");
  main.setAttribute("aria-busy", "true");
  paint();
  fetchData().then(() => {
    if (t !== rt) return;
    DB = REAL;
    main.classList.remove("loading");
    main.removeAttribute("aria-busy");
    paint();
  });
  first = false;
}

/* ---- 8. theme & shell ---- */
let th;
try {
  th = localStorage.getItem("tally-theme");
} catch (e) {}
th =
  th ||
  (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
function setTh(t) {
  th = t;
  document.documentElement.dataset.theme = t;
  const b = $("#th");
  icon(b, t === "light" ? "moon" : "sun");
  $("span:not(.ic)", b).textContent =
    t === "light" ? "Dark mode" : "Light mode";
  try {
    localStorage.setItem("tally-theme", t);
  } catch (e) {}
}
$("#th").onclick = () => setTh(th === "light" ? "dark" : "light");
$("#tg").onclick = () => $("#app").classList.toggle("sm");
document.addEventListener("click", (e) => {
  // global actions
  closeMenu();
  const a = e.target.closest("[data-act]")?.dataset.act;
  if (a === "new") editW();
  if (a === "eye") {
    hide = !hide;
    paint();
  }
});
addEventListener("hashchange", () => {
  route();
  scrollTo(0, 0);
});
setTh(th);
route();
