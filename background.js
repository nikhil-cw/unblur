chrome.commands.onCommand.addListener((command, tab) => {
  if (command !== "toggle-unblur" || !tab?.id) return;
  // Rejects on tabs without our content script, i.e. every other site.
  chrome.tabs.sendMessage(tab.id, command).catch(() => {});
});
