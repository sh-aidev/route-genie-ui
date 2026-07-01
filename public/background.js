let routeGenieTabId = null;

chrome.action.onClicked.addListener(async () => {
  if (routeGenieTabId !== null) {
    try {
      await chrome.tabs.update(routeGenieTabId, { active: true });
      chrome.tabs.get(routeGenieTabId, (tab) => {
        if (chrome.runtime.lastError || !tab) {
          openNewTab();
        } else {
          chrome.windows.update(tab.windowId, { focused: true });
        }
      });
      return;
    } catch {
      // tab was closed, open a new one
    }
  }
  openNewTab();
});

function openNewTab() {
  chrome.tabs.create({ url: chrome.runtime.getURL('index.html') }, (tab) => {
    routeGenieTabId = tab.id;
  });
}

// Clean up when tab is closed
chrome.tabs.onRemoved.addListener((tabId) => {
  if (tabId === routeGenieTabId) {
    routeGenieTabId = null;
  }
});
