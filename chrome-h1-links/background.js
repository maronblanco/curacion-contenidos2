const TWO_HOURS = 2 * 60 * 60 * 1000;

async function getStoredLinks() {
  const { links = [] } = await chrome.storage.local.get('links');
  return Array.isArray(links) ? links : [];
}

async function saveLinks(links) {
  await chrome.storage.local.set({ links });
}

async function cleanExpiredLinks() {
  const links = await getStoredLinks();
  const now = Date.now();
  const freshLinks = links.filter((link) => now - link.timestamp <= TWO_HOURS);
  if (freshLinks.length !== links.length) {
    await saveLinks(freshLinks);
  }
  return freshLinks;
}

function createId() {
  if (crypto?.randomUUID) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2, 11);
}

async function addCurrentTabLink() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.id || !tab.url) {
    throw new Error('No se pudo determinar la pestaña activa.');
  }

  let pageData;
  try {
    pageData = await chrome.tabs.sendMessage(tab.id, { action: 'extractPageData' });
  } catch (error) {
    console.warn('Fallo al comunicarse con el content script, se intentará ejecutar un script.', error);
    const [{ result }] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        const heading = document.querySelector('h1');
        const title = heading ? heading.innerText.trim() : document.title || 'Sin título';
        return {
          title,
          html: document.documentElement.outerHTML
        };
      }
    });
    pageData = result;
  }

  if (!pageData) {
    throw new Error('No se pudo obtener la información de la página.');
  }

  const links = await cleanExpiredLinks();
  const id = createId();
  const entry = {
    id,
    url: tab.url,
    title: pageData.title || tab.title || 'Sin título',
    html: pageData.html || '',
    timestamp: Date.now()
  };

  links.push(entry);
  await saveLinks(links);
  return entry;
}

async function deleteLink(id) {
  const links = await getStoredLinks();
  const filtered = links.filter((link) => link.id !== id);
  await saveLinks(filtered);
  return filtered;
}

async function downloadAllLinks() {
  const links = await getStoredLinks();
  if (!links.length) {
    return 0;
  }

  let downloaded = 0;
  for (const link of links) {
    if (!link.html) {
      continue;
    }
    const safeTitle = (link.title || 'pagina').replace(/[^a-z0-9_-]+/gi, '_').slice(0, 50) || 'pagina';
    const filename = `${safeTitle}.html`;
    const blob = new Blob([link.html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    try {
      await chrome.downloads.download({ url, filename, saveAs: false });
      downloaded += 1;
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  return downloaded;
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  const actions = {
    async addLink() {
      const entry = await addCurrentTabLink();
      return { success: true, entry };
    },
    async getLinks() {
      const links = await cleanExpiredLinks();
      return { success: true, links };
    },
    async deleteLink() {
      if (!message.id) {
        throw new Error('Falta el identificador del enlace.');
      }
      const links = await deleteLink(message.id);
      return { success: true, links };
    },
    async downloadAll() {
      const count = await downloadAllLinks();
      return { success: true, count };
    }
  };

  if (!message || !message.action || !actions[message.action]) {
    return false;
  }

  actions[message.action]()
    .then((data) => sendResponse(data))
    .catch((error) => {
      console.error(error);
      sendResponse({ success: false, error: error.message });
    });

  return true;
});
