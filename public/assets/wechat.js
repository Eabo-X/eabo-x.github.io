const dialog = document.getElementById('wechat-dialog');
const link = document.querySelector('[aria-controls="wechat-dialog"]');
const id = document.getElementById('wechat-id');
const copy = dialog.querySelector('.wechat-copy');

// The link opens the standalone QR code if dialogs are unavailable.
if (typeof dialog.showModal === 'function') {
  link.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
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
