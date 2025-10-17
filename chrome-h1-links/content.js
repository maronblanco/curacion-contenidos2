chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || message.action !== 'extractPageData') {
    return false;
  }

  const heading = document.querySelector('h1');
  const title = heading ? heading.innerText.trim() : document.title || 'Sin título';
  const html = document.documentElement.outerHTML;

  sendResponse({ title, html });
  return true;
});
