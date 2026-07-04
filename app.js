const PLACES = [
  "Kazimierz",
  "AGH Campus",
  "Kraków Główny",
  "Bonarka",
  "Nowa Huta",
  "Podgórze",
  "Wawel",
  "Bronowice",
  "Ruczaj",
  "Stare Miasto",
  "Kraków Airport",
  "Galeria Krakowska",
];

const SAMPLE_RIDES = [
  {
    id: 1,
    from: "Kazimierz",
    to: "AGH Campus",
    date: "2026-07-07",
    time: "08:15",
    schedule: "recurring",
    role: "driver",
    host: "Anna K.",
    hostInitial: "A",
    womenVerified: true,
    seats: 2,
    taken: 1,
    motivations: ["eco", "women"],
  },
  {
    id: 2,
    from: "Kraków Główny",
    to: "Kraków Airport",
    date: "2026-07-08",
    time: "06:30",
    schedule: "once",
    role: "driver",
    host: "Marek W.",
    hostInitial: "M",
    womenVerified: false,
    seats: 3,
    taken: 1,
    motivations: ["split"],
    uberPrice: 89,
  },
  {
    id: 3,
    from: "Nowa Huta",
    to: "Stare Miasto",
    date: "2026-07-07",
    time: "17:45",
    schedule: "recurring",
    role: "driver",
    host: "Ewa S.",
    hostInitial: "E",
    womenVerified: true,
    seats: 1,
    taken: 0,
    motivations: ["kindness", "women"],
  },
  {
    id: 4,
    from: "Ruczaj",
    to: "Bonarka",
    date: "2026-07-09",
    time: "12:00",
    schedule: "once",
    role: "passenger",
    host: "Tomek P.",
    hostInitial: "T",
    womenVerified: false,
    seats: 1,
    taken: 0,
    motivations: ["eco", "split"],
    uberPrice: 42,
  },
  {
    id: 5,
    from: "Bronowice",
    to: "Wawel",
    date: "2026-07-10",
    time: "09:00",
    schedule: "recurring",
    role: "driver",
    host: "Kasia M.",
    hostInitial: "K",
    womenVerified: true,
    seats: 2,
    taken: 0,
    motivations: ["kindness", "eco", "women"],
  },
];

let rides = [...SAMPLE_RIDES];
let carmaBalance = 320;
let carmaHistory = [
  { text: "Drove passenger Kazimierz → AGH", amount: 15, date: "Jul 2" },
  { text: "Booked seat with Carma", amount: -20, date: "Jul 1" },
  { text: "Kindness ride bonus", amount: 25, date: "Jun 28" },
  { text: "Ride swap completed", amount: 10, date: "Jun 27" },
];

let swapProposals = [
  { partner: "Kasia M.", route: "Kazimierz → AGH Campus", start: "Jul 7", pattern: "Weekdays" },
];

const MOTIVATION_LABELS = {
  eco: { label: "Eco", class: "eco" },
  kindness: { label: "Kindness", class: "kindness" },
  women: { label: "Women for women", class: "women" },
  split: { label: "Split Uber 50%", class: "split" },
};

function $(sel) {
  return document.querySelector(sel);
}

function $$(sel) {
  return document.querySelectorAll(sel);
}

function showToast(msg) {
  const toast = $("#toast");
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2800);
}

function updateCarmaDisplay() {
  $("#carmaBalance").textContent = carmaBalance;
  $("#carmaBalanceLarge").textContent = carmaBalance;
}

function populatePlaceSelects() {
  const selects = ["#fromPlace", "#toPlace", "#filterFrom", "#filterTo", "#swapRoute"];
  selects.forEach((sel) => {
    const el = $(sel);
    if (!el) return;
    const isRoute = sel === "#swapRoute";
    const isFilter = sel.startsWith("#filter");
    if (isFilter && el.options.length > 1) return;

    if (isRoute) {
      PLACES.forEach((from, i) => {
        PLACES.forEach((to, j) => {
          if (from === to) return;
          const opt = document.createElement("option");
          opt.value = `${from}|${to}`;
          opt.textContent = `${from} → ${to}`;
          el.appendChild(opt);
        });
      });
      return;
    }

    const startIdx = isFilter ? 1 : 0;
    if (isFilter) return;

    PLACES.forEach((place) => {
      const opt = document.createElement("option");
      opt.value = place;
      opt.textContent = place;
      el.appendChild(opt);
    });
  });

  ["#filterFrom", "#filterTo"].forEach((sel) => {
    const el = $(sel);
    PLACES.forEach((place) => {
      const opt = document.createElement("option");
      opt.value = place;
      opt.textContent = place;
      el.appendChild(opt);
    });
  });
}

function formatDate(dateStr) {
  const d = new Date(dateStr + "T12:00:00");
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
}

function renderRideCard(ride) {
  const tags = ride.motivations
    .map((m) => {
      const t = MOTIVATION_LABELS[m];
      return `<span class="tag ${t.class}">${t.label}</span>`;
    })
    .join("");

  const scheduleBadge =
    ride.schedule === "recurring"
      ? '<span class="ride-schedule-badge recurring">↻ Weekly</span>'
      : '<span class="ride-schedule-badge">One-time</span>';

  const seatsLeft = ride.seats - ride.taken;
  const roleLabel = ride.role === "driver" ? "offering ride" : "seeking ride";
  const avatarClass = ride.womenVerified ? "avatar women-verified" : "avatar";

  let splitInfo = "";
  if (ride.motivations.includes("split") && ride.uberPrice) {
    splitInfo = `<span>Uber ~${ride.uberPrice} zł → <strong>${Math.round(ride.uberPrice / 2)} zł each</strong></span>`;
  }

  const joinDisabled = seatsLeft === 0 ? "disabled" : "";
  const joinLabel = seatsLeft === 0 ? "Full" : `Join (${seatsLeft} seat${seatsLeft > 1 ? "s" : ""})`;

  return `
    <article class="ride-card" data-id="${ride.id}">
      <div class="ride-card-header">
        <div class="ride-route">${ride.from} <span>→</span> ${ride.to}</div>
        ${scheduleBadge}
      </div>
      <div class="ride-meta">
        <span>📅 ${formatDate(ride.date)} at ${ride.time}</span>
        <span>${ride.role === "driver" ? "🚗" : "🧳"} ${roleLabel}</span>
        ${splitInfo}
      </div>
      <div class="ride-tags">${tags}</div>
      <div class="ride-card-footer">
        <div class="ride-host">
          <span class="${avatarClass}">${ride.hostInitial}</span>
          <span>${ride.host}${ride.womenVerified ? " · verified ♀" : ""}</span>
        </div>
        <div class="ride-actions">
          ${ride.motivations.includes("split") ? '<button class="btn btn-sm btn-split" data-action="split">Match Uber</button>' : ""}
          <button class="btn btn-sm btn-join" data-action="join" ${joinDisabled}>${joinLabel}</button>
        </div>
      </div>
    </article>
  `;
}

function getFilteredRides() {
  const women = $("#filterWomen").checked;
  const eco = $("#filterEco").checked;
  const kindness = $("#filterKindness").checked;
  const split = $("#filterSplit").checked;
  const from = $("#filterFrom").value;
  const to = $("#filterTo").value;

  return rides.filter((r) => {
    if (women && !r.motivations.includes("women")) return false;
    if (eco && !r.motivations.includes("eco")) return false;
    if (kindness && !r.motivations.includes("kindness")) return false;
    if (split && !r.motivations.includes("split")) return false;
    if (from && r.from !== from) return false;
    if (to && r.to !== to) return false;
    return true;
  });
}

function renderRides() {
  const list = $("#rideList");
  const filtered = getFilteredRides();

  if (filtered.length === 0) {
    list.innerHTML = '<div class="empty-state">No rides match your filters. Try adjusting or create one!</div>';
    return;
  }

  list.innerHTML = filtered.map(renderRideCard).join("");

  list.querySelectorAll("[data-action='join']").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const card = e.target.closest(".ride-card");
      const id = Number(card.dataset.id);
      const ride = rides.find((r) => r.id === id);
      if (!ride || ride.taken >= ride.seats) return;

      const cost = ride.motivations.includes("kindness") ? 0 : 20;
      if (cost > 0 && carmaBalance < cost) {
        showToast("Not enough Carma! Earn more by driving others.");
        return;
      }

      ride.taken += 1;
      if (cost > 0) {
        carmaBalance -= cost;
        carmaHistory.unshift({ text: `Joined ${ride.from} → ${ride.to}`, amount: -cost, date: "Today" });
      } else {
        showToast("Kindness ride — no Carma needed. Thank you for sharing!");
      }
      updateCarmaDisplay();
      renderCarmaHistory();
      renderRides();
      showToast(`You're in! ${cost > 0 ? cost + " Carma spent." : ""}`);
    });
  });

  list.querySelectorAll("[data-action='split']").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const card = e.target.closest(".ride-card");
      const id = Number(card.dataset.id);
      const ride = rides.find((r) => r.id === id);
      if (!ride) return;
      const half = ride.uberPrice ? Math.round(ride.uberPrice / 2) : 25;
      showToast(`Uber match found! You pay ~${half} zł instead of ${ride.uberPrice || 50} zł.`);
      carmaBalance += 12;
      carmaHistory.unshift({ text: "Uber split match bonus", amount: 12, date: "Today" });
      updateCarmaDisplay();
      renderCarmaHistory();
    });
  });
}

function renderCarmaHistory() {
  const el = $("#carmaHistory");
  el.innerHTML = carmaHistory
    .slice(0, 6)
    .map(
      (h) => `
    <div class="history-item">
      <span>${h.text} <small style="color:var(--text-muted)">· ${h.date}</small></span>
      <span class="${h.amount > 0 ? "positive" : "negative"}">${h.amount > 0 ? "+" : ""}${h.amount}</span>
    </div>
  `
    )
    .join("");
}

function renderSwapList() {
  const el = $("#swapList");
  if (swapProposals.length === 0) {
    el.innerHTML = "";
    return;
  }
  el.innerHTML =
    "<h3 style='font-size:0.95rem;margin:0 0 0.5rem'>Your swap schedules</h3>" +
    swapProposals
      .map(
        (s) => `
    <div class="swap-card">
      <strong>${s.route}</strong> with ${s.partner}<br>
      <small style="color:var(--text-muted)">Starting ${s.start} · ${s.pattern}</small>
    </div>
  `
      )
      .join("");
}

function setupTabs() {
  $$(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      $$(".tab").forEach((t) => {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      $$(".panel").forEach((p) => p.classList.remove("active"));

      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");
      $(`#panel-${tab.dataset.tab}`).classList.add("active");
    });
  });
}

function setupFilters() {
  ["#filterWomen", "#filterEco", "#filterKindness", "#filterSplit", "#filterFrom", "#filterTo"].forEach(
    (sel) => {
      $(sel).addEventListener("change", renderRides);
    }
  );
}

function calcEarnPreview() {
  let earn = 10;
  const motivations = $$('input[name="motivation"]:checked');
  motivations.forEach((m) => {
    if (m.value === "eco") earn += 10;
    if (m.value === "kindness") earn += 15;
    if (m.value === "women") earn += 5;
    if (m.value === "split") earn += 2;
  });
  if ($("#role").value === "driver") earn += 5;
  $("#earnPreview").textContent = `+${earn} Carma`;
}

function setupCreateForm() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  $("#rideDate").value = tomorrow.toISOString().split("T")[0];
  $("#swapStart").value = tomorrow.toISOString().split("T")[0];

  $$('input[name="motivation"], #role').forEach((el) => {
    el.addEventListener("change", calcEarnPreview);
  });
  calcEarnPreview();

  $("#createForm").addEventListener("submit", (e) => {
    e.preventDefault();

    const motivations = [...$$('input[name="motivation"]:checked')].map((m) => m.value);
    const schedule = document.querySelector('input[name="schedule"]:checked').value;

    const newRide = {
      id: Date.now(),
      from: $("#fromPlace").value,
      to: $("#toPlace").value,
      date: $("#rideDate").value,
      time: $("#rideTime").value,
      schedule,
      role: $("#role").value,
      host: "You",
      hostInitial: "Y",
      womenVerified: motivations.includes("women"),
      seats: Number($("#seats").value),
      taken: 0,
      motivations: motivations.length ? motivations : ["eco"],
      uberPrice: motivations.includes("split") ? 55 : undefined,
    };

    rides.unshift(newRide);
    showToast("Ride published! Others in Kraków can now see and join.");
    renderRides();

    $$(".tab").forEach((t) => {
      t.classList.remove("active");
      t.setAttribute("aria-selected", "false");
    });
    $$(".panel").forEach((p) => p.classList.remove("active"));
    $('.tab[data-tab="browse"]').classList.add("active");
    $('.tab[data-tab="browse"]').setAttribute("aria-selected", "true");
    $("#panel-browse").classList.add("active");
  });
}

function setupSwapForm() {
  $("#swapForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const partner = $("#swapPartner").value || "Partner";
    const routeVal = $("#swapRoute").value;
    const [from, to] = routeVal.split("|");
    const route = `${from} → ${to}`;
    const start = new Date($("#swapStart").value + "T12:00:00").toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
    });
    const pattern =
      $("#swapDays").value === "weekdays"
        ? "Weekdays"
        : $("#swapDays").value === "daily"
          ? "Daily"
          : "Mon & Wed";

    swapProposals.unshift({ partner, route, start, pattern });
    renderSwapList();
    showToast(`Swap proposed to ${partner}! Day 1 you drive, Day 2 they drive.`);
  });
}

function setupCarmaDemo() {
  $("#demoEarn").addEventListener("click", () => {
    carmaBalance += 15;
    carmaHistory.unshift({ text: "Demo: drove a passenger", amount: 15, date: "Today" });
    updateCarmaDisplay();
    renderCarmaHistory();
    showToast("+15 Carma earned!");
  });

  $("#demoSpend").addEventListener("click", () => {
    if (carmaBalance < 20) {
      showToast("Not enough Carma (need 20).");
      return;
    }
    carmaBalance -= 20;
    carmaHistory.unshift({ text: "Demo: booked a seat", amount: -20, date: "Today" });
    updateCarmaDisplay();
    renderCarmaHistory();
    showToast("Seat booked with 20 Carma.");
  });
}

function init() {
  populatePlaceSelects();
  setupTabs();
  setupFilters();
  setupCreateForm();
  setupSwapForm();
  setupCarmaDemo();
  updateCarmaDisplay();
  renderRides();
  renderCarmaHistory();
  renderSwapList();
}

init();
