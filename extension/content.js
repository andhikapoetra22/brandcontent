(() => {
  const PILL_ID = "brandrail-inline-check-pill";
  let lastSelection = "";

  function removePill() {
    const existing = document.getElementById(PILL_ID);
    if (existing) existing.remove();
  }

  function showPill(x, y, text) {
    removePill();
    const btn = document.createElement("button");
    btn.id = PILL_ID;
    btn.type = "button";
    btn.textContent = "BrandRail check";
    Object.assign(btn.style, {
      position: "fixed",
      left: `${Math.min(window.innerWidth - 150, Math.max(12, x))}px`,
      top: `${Math.min(window.innerHeight - 44, Math.max(12, y + 10))}px`,
      zIndex: "2147483647",
      background: "#0F5A5E",
      color: "#FFFFFF",
      border: "1px solid rgba(255,255,255,0.2)",
      borderRadius: "9999px",
      padding: "6px 12px",
      fontSize: "12px",
      fontWeight: "600",
      fontFamily: "system-ui, -apple-system, sans-serif",
      boxShadow: "0 8px 20px rgba(15, 23, 42, 0.22)",
      cursor: "pointer",
    });

    btn.addEventListener("mousedown", (e) => {
      e.preventDefault();
      e.stopPropagation();
    });

    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      chrome.runtime.sendMessage({
        type: "BRANDRAIL_OPEN_WITH_TEXT",
        text,
        context: document.title || window.location.hostname,
      });
      removePill();
    });

    document.body.appendChild(btn);
  }

  document.addEventListener("mouseup", (event) => {
    const target = event.target;
    if (target && target.id === PILL_ID) return;

    setTimeout(() => {
      const sel = window.getSelection()?.toString().trim() || "";
      if (sel.length >= 12) {
        lastSelection = sel;
        showPill(event.clientX, event.clientY, sel);
      } else {
        lastSelection = "";
        removePill();
      }
    }, 30);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") removePill();
  });

  document.addEventListener("scroll", () => {
    if (lastSelection) removePill();
  }, { passive: true });
})();
