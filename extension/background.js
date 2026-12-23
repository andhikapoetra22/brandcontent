const CONTEXT_MENU_ID = "brandrail-check-selection";

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: CONTEXT_MENU_ID,
    title: "Check grammar & Brand DNA with BrandRail",
    contexts: ["selection"],
  });

  if (chrome.sidePanel && chrome.sidePanel.setPanelBehavior) {
    chrome.sidePanel
      .setPanelBehavior({ openPanelOnActionClick: true })
      .catch(() => {});
  }
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId !== CONTEXT_MENU_ID) return;
  const selected = (info.selectionText || "").trim();
  const pageTitle = tab?.title || "";
  const pageUrl = tab?.url || "";

  chrome.storage.local.set({
    brandrailPendingDraft: {
      text: selected,
      context: pageTitle || pageUrl,
      updatedAt: Date.now(),
    },
  });

  if (tab?.windowId && chrome.sidePanel && chrome.sidePanel.open) {
    chrome.sidePanel.open({ windowId: tab.windowId }).catch(() => {});
  }
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg?.type === "BRANDRAIL_OPEN_WITH_TEXT") {
    chrome.storage.local.set({
      brandrailPendingDraft: {
        text: String(msg.text || "").trim(),
        context: String(msg.context || sender.tab?.title || ""),
        updatedAt: Date.now(),
      },
    });
    if (sender.tab?.windowId && chrome.sidePanel && chrome.sidePanel.open) {
      chrome.sidePanel.open({ windowId: sender.tab.windowId }).catch(() => {});
    }
    sendResponse({ ok: true });
  }
  return true;
});
