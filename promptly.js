(() => {

  // ==========================================
  // ELEMENTS
  // ==========================================
  const STORAGE_KEY = "promptly-saved-prompts-v1";

  const form     = document.querySelector("#prompt-form");
  const input    = document.querySelector("#prompt-input");
  const list     = document.querySelector("#prompt-list");
  const count    = document.querySelector("#saved-count");
  const clearAll = document.querySelector("#clear-all");
  const toast    = document.querySelector("#toast");

  const premiumBtn   = document.querySelector("#premium-btn");
  const premiumBox   = document.querySelector("#premium-box");
  const premiumClose = document.querySelector("#premium-close");


  // ==========================================
  // LOAD SAVED PROMPTS
  // ==========================================
  let prompts = [];

  try {
    prompts = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

    if (!Array.isArray(prompts)) {
      prompts = [];
    }
  } catch {
    prompts = [];
  }
  // ==========================================
  // HELPERS
  // ==========================================
  const sparkleIcon =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">' +
    '<path d="M12 3.5 14.3 9.7 20.5 12l-6.2 2.3L12 20.5l-2.3-6.2L3.5 12l6.2-2.3L12 3.5Z"/>' +
    '</svg>';

  const closeIcon =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">' +
    '<path d="m6 6 12 12M18 6 6 18"/>' +
    '</svg>';

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prompts));
      return true;
    } catch {
      return false;
    }
  }

  let toastTimer;

  function notify(message) {
    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
  }


  // ==========================================
  // RENDER SAVED PROMPTS
  // ==========================================
  function render() {
    list.replaceChildren();

    // These two may be missing from the page, so check first
    if (count)    count.textContent = prompts.length;
    if (clearAll) clearAll.hidden = prompts.length === 0;

    // Empty state
    if (!prompts.length) {
      const empty = document.createElement("div");
      empty.className = "empty";
      empty.textContent = "Your saved ideas will show up here.";
      list.append(empty);
      return;
    }

    // One row per saved prompt
    prompts.forEach((item, index) => {

      const row = document.createElement("article");
      row.className = "saved-item";

      const badge = document.createElement("span");
      badge.className = "item-icon";
      badge.innerHTML = sparkleIcon;

      const copy = document.createElement("div");
      copy.className = "item-copy";

      const text = document.createElement("span");
      text.className = "item-text";
      text.textContent = item.text;

      const time = document.createElement("span");
      time.className = "item-time";
      time.textContent = item.date;

      copy.append(text, time);

      // "Use prompt" button
      const open = document.createElement("button");
      open.className = "item-open";
      open.type = "button";
      open.textContent = "Use prompt";
      open.setAttribute("aria-label", "Use prompt: " + item.text);

      open.addEventListener("click", () => {
        input.value = item.text;
        input.focus();
        input.scrollIntoView({ behavior: "smooth", block: "center" });
      });

      // Delete button
      const remove = document.createElement("button");
      remove.className = "item-delete";
      remove.type = "button";
      remove.setAttribute("aria-label", "Delete prompt");
      remove.innerHTML = closeIcon;

      remove.addEventListener("click", () => {
        prompts.splice(index, 1);
        persist();
        render();
      });

      row.append(badge, copy, open, remove);
      list.append(row);
    });
  }


  // ==========================================
  // SAVE A NEW PROMPT
  // ==========================================
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const text = input.value.trim();

    if (!text) {
      input.focus();
      return;
    }

    const date = new Intl.DateTimeFormat(undefined, {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit"
    }).format(new Date());

    prompts.unshift({ text, date });
    prompts = prompts.slice(0, 50);

    if (!persist()) {
      notify("Could not save — check your browser storage settings.");
    }

    notify("Prompt saved on this device");
    render();

    // Carry the submitted idea to the selling page in the URL.
    const destination = new URL("Selling.html", window.location.href);
    destination.searchParams.set("prompt", text);
    window.location.assign(destination.href);
  });


  // ==========================================
  // CLEAR BUTTONS
  // ==========================================
  document.querySelector("#clear-input").addEventListener("click", () => {
    input.value = "";
    input.focus();
  });

  if (clearAll) {
    clearAll.addEventListener("click", () => {
      prompts = [];
      persist();
      render();
      notify("Saved prompts cleared");
    });
  }


  // ==========================================
  // SUGGESTION CHIPS
  // ==========================================
  document.querySelectorAll(".suggestion").forEach((button) => {
    button.addEventListener("click", () => {
      input.value = button.textContent.replace(/^✦\s*/, "");
      input.focus();
    });
  });


  // ==========================================
  // SELL ADS BUTTON
  // ==========================================
  const sellAdsBtn = document.querySelector("#sell-ads-btn");
  if (sellAdsBtn) {
    sellAdsBtn.addEventListener("click", () => {
      notify("Ad listing checkout initiated ($2.99 / ad)");
    });
  }


  // ==========================================
  // PREMIUM BOX
  // ==========================================
  function setPremiumBox(open) {
    premiumBox.hidden = !open;
    premiumBtn.setAttribute("aria-expanded", String(open));
  }

  premiumBtn.addEventListener("click", () => {
    setPremiumBox(premiumBox.hidden);
  });

  premiumClose.addEventListener("click", () => {
    setPremiumBox(false);
  });

  // Close when clicking outside the box
  document.addEventListener("click", (event) => {
    const clickedInside =
      premiumBox.contains(event.target) || premiumBtn.contains(event.target);

    if (!clickedInside) {
      setPremiumBox(false);
    }
  });

  // Close with the Escape key
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setPremiumBox(false);
    }
  });


  // ==========================================
  // START
  // ==========================================
  render();

})();
