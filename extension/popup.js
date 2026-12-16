const SETTINGS_KEY = 'moeys_studio_settings_v1';
const WORKSHEETS_KEY = 'moeys_khmer_worksheets_v1';

function openExtensionPage(query = '') {
  const url = chrome.runtime.getURL(`index.html${query}`);
  chrome.tabs.create({ url });
  window.close();
}

function showGrabError(msg) {
  const box = document.getElementById('grab-error');
  if (!box) return;
  box.textContent = msg;
  box.classList.remove('hidden');
}

function loadStatusAndRecent() {
  chrome.storage.local.get([SETTINGS_KEY], (items) => {
    const saved = items?.[SETTINGS_KEY] || {};
    const hasKey = Boolean(saved.geminiApiKey && String(saved.geminiApiKey).trim());
    const pill = document.getElementById('btn-ai-status');
    const txt = document.getElementById('ai-status-text');
    if (pill && txt) {
      pill.classList.remove('demo', 'gemini');
      pill.classList.add(hasKey ? 'gemini' : 'demo');
      txt.textContent = hasKey ? 'Gemini Active' : 'Demo Mode';
    }
  });

  try {
    const raw = localStorage.getItem(WORKSHEETS_KEY);
    const list = raw ? JSON.parse(raw) : [];
    const countEl = document.getElementById('saved-count');
    if (countEl) countEl.textContent = String(Array.isArray(list) ? list.length : 0);

    const container = document.getElementById('recent-list');
    if (!container || !Array.isArray(list) || list.length === 0) return;

    container.innerHTML = '';
    list.slice(0, 3).forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'recent-item';

      const titleEl = document.createElement('div');
      titleEl.className = 'recent-title';
      titleEl.textContent = item.title || 'សន្លឹកកិច្ចការ';

      const metaEl = document.createElement('div');
      metaEl.className = 'recent-meta';
      const dateStr = item.createdAt
        ? new Date(item.createdAt).toLocaleDateString('km-KH')
        : '';
      metaEl.textContent = `ថ្នាក់ទី${item.gradeId || ''} · ${item.subjectCode || ''} · ${dateStr}`;

      btn.appendChild(titleEl);
      btn.appendChild(metaEl);
      btn.addEventListener('click', () => {
        openExtensionPage(`?tab=workspace&open=${encodeURIComponent(item.id)}`);
      });
      container.appendChild(btn);
    });
  } catch {
    // ignore storage read error
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadStatusAndRecent();

  document.getElementById('btn-open-studio')?.addEventListener('click', () => {
    openExtensionPage('?tab=workspace');
  });

  document.getElementById('btn-ai-status')?.addEventListener('click', () => {
    openExtensionPage('?tab=settings');
  });

  document.getElementById('btn-library')?.addEventListener('click', () => {
    openExtensionPage('?tab=library');
  });

  document.getElementById('btn-blueprint')?.addEventListener('click', () => {
    openExtensionPage('?tab=blueprint');
  });

  document.getElementById('btn-settings')?.addEventListener('click', () => {
    openExtensionPage('?tab=settings');
  });

  document.getElementById('btn-side-panel')?.addEventListener('click', async () => {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (chrome.sidePanel && tab && typeof tab.windowId === 'number') {
        await chrome.sidePanel.open({ windowId: tab.windowId });
        window.close();
      } else {
        openExtensionPage('?tab=workspace');
      }
    } catch {
      openExtensionPage('?tab=workspace');
    }
  });

  document.getElementById('btn-grab-page')?.addEventListener('click', async () => {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab || !tab.id || !tab.url || /^(edge|chrome|about):/i.test(tab.url)) {
        showGrabError(
          'មិនអាចដកស្រង់អត្ថបទពីទំព័រប្រព័ន្ធ Edge បានទេ។ សូមបើកទំព័រវេបសាយមេរៀនជាមុនសិន។'
        );
        return;
      }

      const results = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {
          const sel = window.getSelection ? String(window.getSelection()).trim() : '';
          if (sel && sel.length >= 20) return sel.slice(0, 14000);
          const mainEl =
            document.querySelector('article') ||
            document.querySelector('main') ||
            document.body;
          return (mainEl?.innerText || '').trim().slice(0, 14000);
        },
      });

      const extracted = results?.[0]?.result ? String(results[0].result).trim() : '';
      if (!extracted) {
        showGrabError('រកមិនឃើញអត្ថបទមេរៀននៅលើទំព័រនេះទេ។');
        return;
      }

      chrome.storage.local.set(
        {
          moeys_grabbed_page: {
            title: tab.title || 'មេរៀនដកស្រង់ពីវេបសាយ',
            url: tab.url,
            text: extracted,
            grabbedAt: Date.now(),
          },
        },
        () => {
          openExtensionPage('?tab=workspace&grabbed=1');
        }
      );
    } catch (err) {
      showGrabError(
        'មិនអាចអានអត្ថបទពីទំព័រនេះបានទេ៖ ' + (err && err.message ? err.message : '')
      );
    }
  });
});
