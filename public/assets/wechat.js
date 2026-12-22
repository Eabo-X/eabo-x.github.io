const dialog = document.getElementById('wechat-dialog');
const link = document.querySelector('[aria-controls="wechat-dialog"]');
const id = document.getElementById('wechat-id');
const copy = dialog.querySelector('.wechat-copy');
const openApp = dialog.querySelector('.wechat-open');
const help = dialog.querySelector('.wechat-help');

// WeChat for Mac can accept weixin:// without bringing its window forward.
// iPadOS can report a Mac platform when browsing desktop sites.
const platform = navigator.userAgentData?.platform || navigator.platform;
if (/^mac/i.test(platform) && (navigator.maxTouchPoints ?? 0) < 2) {
  openApp.href = 'xweixin://';
}

// Keep the native click intact. Browsers do not report whether the app opened.
let helpTimer;
openApp.addEventListener('click', () => {
  clearTimeout(helpTimer);
  helpTimer = setTimeout(() => {
    if (dialog.open && !document.hidden) help.hidden = false;
  }, 1500);
});

// The link opens the standalone QR code if dialogs are unavailable.
if (typeof dialog.showModal === 'function') {
  link.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    clearTimeout(helpTimer);
    help.hidden = true;
    resetLabel();
    dialog.showModal();
  });
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}

let resetTimer;
function resetLabel() {
  clearTimeout(resetTimer);
  copy.textContent = copy.lang === 'en' ? copy.dataset.readingEnText : copy.dataset.readingZhText;
}

copy.addEventListener('click', async () => {
  clearTimeout(resetTimer);
  try {
    await navigator.clipboard.writeText(id.textContent);
    if (!dialog.open) return;
    copy.textContent = copy.lang === 'en' ? 'Copied' : '已复制';
  } catch {
    if (!dialog.open) return;
    window.getSelection()?.selectAllChildren(id);
    copy.textContent = copy.lang === 'en' ? 'Copy manually' : '请手动复制';
  }
  resetTimer = setTimeout(resetLabel, 2500);
});
