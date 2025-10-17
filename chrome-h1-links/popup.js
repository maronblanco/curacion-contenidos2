const listElement = document.getElementById('links-list');
const addButton = document.getElementById('add-link');
const downloadButton = document.getElementById('download-all');
const statusElement = document.getElementById('status');
const template = document.getElementById('link-template');

function showStatus(message, isError = false) {
  statusElement.textContent = message;
  statusElement.style.color = isError ? '#dc2626' : '#059669';
  if (message) {
    setTimeout(() => {
      statusElement.textContent = '';
    }, 4000);
  }
}

function createLinkElement(link) {
  const element = template.content.firstElementChild.cloneNode(true);
  const titleElement = element.querySelector('.title');
  const urlElement = element.querySelector('.url');
  const copyButton = element.querySelector('.copy');
  const deleteButton = element.querySelector('.delete');

  titleElement.textContent = link.title || 'Sin título';
  urlElement.textContent = link.url;
  urlElement.href = link.url;

  copyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(link.url);
      showStatus('Enlace copiado al portapapeles.');
    } catch (error) {
      console.error(error);
      showStatus('No se pudo copiar el enlace.', true);
    }
  });

  deleteButton.addEventListener('click', async () => {
    const response = await chrome.runtime.sendMessage({ action: 'deleteLink', id: link.id });
    if (response?.success) {
      renderLinks(response.links);
      showStatus('Enlace eliminado.');
    } else {
      showStatus(response?.error || 'No se pudo eliminar el enlace.', true);
    }
  });

  return element;
}

function renderLinks(links) {
  listElement.innerHTML = '';
  if (!links.length) {
    const empty = document.createElement('li');
    empty.className = 'empty-state';
    empty.textContent = 'Aún no hay enlaces guardados.';
    listElement.appendChild(empty);
    return;
  }

  for (const link of links) {
    listElement.appendChild(createLinkElement(link));
  }
}

async function loadLinks() {
  const response = await chrome.runtime.sendMessage({ action: 'getLinks' });
  if (response?.success) {
    renderLinks(response.links);
  } else {
    renderLinks([]);
    showStatus(response?.error || 'No se pudieron cargar los enlaces.', true);
  }
}

addButton.addEventListener('click', async () => {
  addButton.disabled = true;
  showStatus('Guardando enlace…');
  try {
    const response = await chrome.runtime.sendMessage({ action: 'addLink' });
    if (response?.success) {
      const linksResponse = await chrome.runtime.sendMessage({ action: 'getLinks' });
      if (linksResponse?.success) {
        renderLinks(linksResponse.links);
      }
      showStatus('Enlace guardado correctamente.');
    } else {
      showStatus(response?.error || 'No se pudo guardar el enlace.', true);
    }
  } catch (error) {
    console.error(error);
    showStatus('Error inesperado al guardar.', true);
  } finally {
    addButton.disabled = false;
  }
});

downloadButton.addEventListener('click', async () => {
  downloadButton.disabled = true;
  showStatus('Descargando archivos…');
  try {
    const response = await chrome.runtime.sendMessage({ action: 'downloadAll' });
    if (response?.success) {
      if (response.count) {
        showStatus(`${response.count} archivo(s) descargado(s).`);
      } else {
        showStatus('No hay enlaces para descargar.', true);
      }
    } else {
      showStatus(response?.error || 'No se pudieron descargar los archivos.', true);
    }
  } catch (error) {
    console.error(error);
    showStatus('Error inesperado durante la descarga.', true);
  } finally {
    downloadButton.disabled = false;
  }
});

loadLinks();
