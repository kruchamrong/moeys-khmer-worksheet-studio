chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: 'moeys-create-from-selection',
      title: 'បង្កើតសន្លឹកកិច្ចការ MOEYS ពីអត្ថបទនេះ',
      contexts: ['selection'],
    });
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId !== 'moeys-create-from-selection') return;
  const text = (info.selectionText || '').trim();
  if (!text) return;

  chrome.storage.local.set(
    {
      moeys_grabbed_page: {
        title: (tab && tab.title) || 'មេរៀនដកស្រង់ពីវេបសាយ',
        url: (tab && tab.url) || '',
        text,
        grabbedAt: Date.now(),
      },
    },
    () => {
      chrome.tabs.create({
        url: chrome.runtime.getURL('index.html?tab=workspace&grabbed=1'),
      });
    }
  );
});
