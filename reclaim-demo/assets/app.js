(() => {
  "use strict";

  const inventory = [
    {
      id: "video-exports",
      name: "Video exports",
      path: "C:\\Users\\Demo\\Videos\\Exports",
      description: "Personal video — inspect before removal",
      size: 286.4,
      type: "folder",
      tone: "video",
      status: "Review",
    },
    {
      id: "downloads",
      name: "Downloads",
      path: "C:\\Users\\Demo\\Downloads",
      description: "Installers and downloaded archives",
      size: 94.6,
      type: "folder",
      tone: "downloads",
      status: "Review",
    },
    {
      id: "captures",
      name: "Game captures",
      path: "C:\\Users\\Demo\\Videos\\Captures",
      description: "Recorded gameplay",
      size: 78.2,
      type: "folder",
      tone: "video",
      status: "Review",
    },
    {
      id: "model-cache",
      name: "Model cache",
      path: "C:\\Users\\Demo\\AI\\Cache",
      description: "Regenerable model data",
      size: 42.8,
      type: "folder",
      tone: "cache",
      status: "Regenerable",
      recommended: true,
    },
    {
      id: "build-cache",
      name: "Build cache",
      path: "C:\\Users\\Demo\\Projects\\BuildCache",
      description: "Regenerable build output",
      size: 31.6,
      type: "folder",
      tone: "cache",
      status: "Regenerable",
      recommended: true,
    },
    {
      id: "protected-system",
      name: "Windows",
      path: "C:\\Windows",
      description: "Protected system files",
      size: 27.3,
      type: "folder",
      tone: "system",
      status: "Protected",
      protected: true,
    },
    {
      id: "photo-library",
      name: "Photo library",
      path: "C:\\Users\\Demo\\Pictures",
      description: "Personal photos — inspect before removal",
      size: 24.9,
      type: "folder",
      tone: "projects",
      status: "Review",
    },
  ];

  const state = {
    filter: "all",
    removed: new Set(),
    selected: new Set(),
    scanning: false,
    scanned: false,
    reclaimed: 0,
  };

  const elements = {
    capacityRing: document.querySelector("#capacity-ring"),
    closeDialog: document.querySelector("#close-dialog"),
    confirmReclaim: document.querySelector("#confirm-reclaim"),
    cancelDialog: document.querySelector("#cancel-dialog"),
    freeSpace: document.querySelector("#free-space"),
    heroStart: document.querySelector("#hero-start"),
    inventoryRows: document.querySelector("#inventory-rows"),
    loopSteps: [...document.querySelectorAll("[data-loop-step]")],
    resetButton: document.querySelector("#reset-button"),
    revealButton: document.querySelector("#reveal-button"),
    reviewButton: document.querySelector("#review-button"),
    reviewDialog: document.querySelector("#review-dialog"),
    reviewList: document.querySelector("#review-list"),
    reviewTotal: document.querySelector("#review-total"),
    scanButton: document.querySelector("#scan-button"),
    scanProgress: document.querySelector("#scan-progress"),
    scanStatus: document.querySelector("#scan-status"),
    selectionCount: document.querySelector("#selection-count"),
    selectionSize: document.querySelector("#selection-size"),
    strata: document.querySelector("#storage-strata"),
    toast: document.querySelector("#toast"),
    usedSpace: document.querySelector("#used-space"),
  };

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const formatSize = (size) => `${size.toFixed(1)} GB`;

  function setLoop(step) {
    const order = ["scan", "see", "review", "reclaim"];
    const activeIndex = order.indexOf(step);
    elements.loopSteps.forEach((item, index) => {
      item.classList.toggle("is-active", index === activeIndex);
      item.classList.toggle("is-complete", index < activeIndex);
    });
  }

  function visibleInventory() {
    return inventory
      .filter((item) => !state.removed.has(item.id))
      .filter((item) => {
        if (state.filter === "folders") return item.type === "folder";
        if (state.filter === "review") return !item.protected;
        return true;
      })
      .sort((a, b) => b.size - a.size);
  }

  function makeRow(item) {
    const row = document.createElement("div");
    row.className = `inventory-row tone-${item.tone}`;
    row.dataset.itemId = item.id;
    if (item.recommended) row.classList.add("is-recommended");
    if (item.protected) row.classList.add("is-protected");
    if (state.selected.has(item.id)) row.classList.add("is-selected");

    const select = document.createElement("label");
    select.className = "row-select";
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = state.selected.has(item.id);
    checkbox.disabled = Boolean(item.protected);
    checkbox.setAttribute("aria-label", item.protected ? `${item.name} is protected` : `Select ${item.name}`);
    const checkmark = document.createElement("span");
    checkmark.setAttribute("aria-hidden", "true");
    select.append(checkbox, checkmark);

    const identity = document.createElement("div");
    identity.className = "row-identity";
    const icon = document.createElement("span");
    icon.className = `file-mark mark-${item.tone}`;
    icon.setAttribute("aria-hidden", "true");
    const text = document.createElement("div");
    const name = document.createElement("strong");
    name.textContent = item.name;
    const path = document.createElement("span");
    path.textContent = item.path;
    text.append(name, path);
    identity.append(icon, text);

    const description = document.createElement("span");
    description.className = "row-description";
    description.textContent = item.description;

    const size = document.createElement("strong");
    size.className = "row-size";
    size.textContent = formatSize(item.size);

    const status = document.createElement("span");
    status.className = `status status-${item.status.toLowerCase()}`;
    status.textContent = item.status;

    row.append(select, identity, description, size, status);

    if (!item.protected) {
      row.addEventListener("click", (event) => {
        if (event.target instanceof HTMLInputElement) return;
        checkbox.checked = !checkbox.checked;
        checkbox.dispatchEvent(new Event("change", { bubbles: true }));
      });
      checkbox.addEventListener("change", () => {
        if (checkbox.checked) state.selected.add(item.id);
        else state.selected.delete(item.id);
        setLoop(state.selected.size ? "review" : "see");
        renderInventory();
      });
    }
    return row;
  }

  function renderInventory() {
    elements.inventoryRows.replaceChildren(...visibleInventory().map(makeRow));
    const selectedItems = inventory.filter((item) => state.selected.has(item.id));
    const total = selectedItems.reduce((sum, item) => sum + item.size, 0);
    elements.selectionCount.textContent = state.selected.size
      ? `${state.selected.size} ${state.selected.size === 1 ? "item" : "items"} selected`
      : "No items selected";
    elements.selectionSize.textContent = state.selected.size
      ? `${formatSize(total)} ready for review`
      : "Choose a reviewable row to continue";
    elements.reviewButton.disabled = state.selected.size === 0;
    elements.revealButton.disabled = state.selected.size === 0;
  }

  function updateCapacity() {
    const initialFree = 310;
    const total = 1860;
    const free = initialFree + state.reclaimed;
    const used = total - free;
    const usedPercent = (used / total) * 100;
    elements.freeSpace.textContent = formatSize(free);
    elements.usedSpace.textContent = `${(used / 1000).toFixed(2)} TB used`;
    elements.capacityRing.style.setProperty("--used", `${usedPercent.toFixed(2)}%`);
    elements.strata.style.setProperty("--reclaimed", `${Math.min(state.reclaimed / 4, 22)}%`);
  }

  function announce(message) {
    elements.toast.textContent = message;
    elements.toast.classList.add("is-visible");
    window.clearTimeout(announce.timeout);
    announce.timeout = window.setTimeout(() => elements.toast.classList.remove("is-visible"), 3200);
  }

  function finishScan() {
    state.scanning = false;
    state.scanned = true;
    elements.scanProgress.classList.remove("is-running");
    elements.scanButton.disabled = false;
    elements.scanButton.textContent = "Rescan simulation";
    elements.heroStart.textContent = "Run simulation again";
    elements.scanStatus.textContent = "2,620,000 files · 582,000 folders · 3.7 s measured profile";
    setLoop("see");
    announce("Synthetic scan complete — no device data was read.");
  }

  function runScan({ scroll = false } = {}) {
    if (state.scanning) return;
    if (scroll) elements.scanButton.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "center" });
    state.scanning = true;
    state.scanned = false;
    state.selected.clear();
    elements.scanButton.disabled = true;
    elements.scanButton.textContent = "Scanning sample records…";
    elements.scanStatus.textContent = "Reading a fixed synthetic inventory…";
    elements.scanProgress.classList.add("is-running");
    setLoop("scan");
    renderInventory();
    window.setTimeout(finishScan, reduceMotion.matches ? 40 : 1050);
  }

  function openReview() {
    const selectedItems = inventory.filter((item) => state.selected.has(item.id));
    elements.reviewList.replaceChildren(
      ...selectedItems.map((item) => {
        const row = document.createElement("div");
        const copy = document.createElement("div");
        const name = document.createElement("strong");
        name.textContent = item.name;
        const path = document.createElement("span");
        path.textContent = item.path;
        copy.append(name, path);
        const size = document.createElement("strong");
        size.textContent = formatSize(item.size);
        row.append(copy, size);
        return row;
      })
    );
    const total = selectedItems.reduce((sum, item) => sum + item.size, 0);
    elements.reviewTotal.textContent = formatSize(total);
    if (typeof elements.reviewDialog.showModal === "function") elements.reviewDialog.showModal();
    else elements.reviewDialog.setAttribute("open", "");
    setLoop("review");
  }

  function closeReview() {
    if (typeof elements.reviewDialog.close === "function") elements.reviewDialog.close();
    else elements.reviewDialog.removeAttribute("open");
  }

  function simulateReclaim() {
    const selectedItems = inventory.filter((item) => state.selected.has(item.id));
    const total = selectedItems.reduce((sum, item) => sum + item.size, 0);
    selectedItems.forEach((item) => state.removed.add(item.id));
    state.reclaimed += total;
    state.selected.clear();
    closeReview();
    updateCapacity();
    renderInventory();
    elements.scanStatus.textContent = `Simulation complete · +${formatSize(total)} free`;
    setLoop("reclaim");
    announce(`Simulation complete: ${formatSize(total)} moved to the fake Recycle Bin.`);
  }

  function resetDemo() {
    state.filter = "all";
    state.removed.clear();
    state.selected.clear();
    state.reclaimed = 0;
    state.scanned = false;
    document.querySelectorAll("[data-filter]").forEach((button) => {
      const active = button.dataset.filter === "all";
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    elements.scanButton.textContent = "Run simulated scan";
    elements.scanStatus.textContent = "Ready for a simulated scan";
    setLoop("scan");
    updateCapacity();
    renderInventory();
    announce("Demo reset. The synthetic inventory is unchanged.");
  }

  elements.scanButton.addEventListener("click", () => runScan());
  elements.heroStart.addEventListener("click", () => runScan({ scroll: true }));
  elements.resetButton.addEventListener("click", resetDemo);
  elements.reviewButton.addEventListener("click", openReview);
  elements.cancelDialog.addEventListener("click", closeReview);
  elements.closeDialog.addEventListener("click", closeReview);
  elements.confirmReclaim.addEventListener("click", simulateReclaim);
  elements.revealButton.addEventListener("click", () => {
    announce("Demo only — the real app would reveal the selected path in its file manager.");
  });
  elements.reviewDialog.addEventListener("click", (event) => {
    if (event.target === elements.reviewDialog) closeReview();
  });

  document.querySelectorAll("[data-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      state.filter = button.dataset.filter;
      document.querySelectorAll("[data-filter]").forEach((candidate) => {
        const active = candidate === button;
        candidate.classList.toggle("is-active", active);
        candidate.setAttribute("aria-pressed", String(active));
      });
      renderInventory();
    });
  });

  updateCapacity();
  renderInventory();
})();
