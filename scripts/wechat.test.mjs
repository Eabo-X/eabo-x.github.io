import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const script = await readFile(new URL('../public/assets/wechat.js', import.meta.url), 'utf8');

function setup(navigator) {
  const trigger = new EventTarget();
  const app = Object.assign(new EventTarget(), { href: 'weixin://' });
  const copy = Object.assign(new EventTarget(), { dataset: { readingZhText: '复制微信号' } });
  const help = { hidden: true };
  const dialog = Object.assign(new EventTarget(), {
    showModal() { this.open = true; },
    close() { this.open = false; },
    querySelector: (selector) => ({ '.wechat-open': app, '.wechat-copy': copy, '.wechat-help': help })[selector],
  });
  const document = {
    getElementById: (id) => id === 'wechat-dialog' ? dialog : { textContent: 'example' },
    querySelector: () => trigger,
  };
  const timers = new Set();
  runInNewContext(script, {
    document, navigator,
    setTimeout(callback) { timers.add(callback); return callback; },
    clearTimeout(callback) { timers.delete(callback); },
  });
  return { trigger, dialog, app, help, flush: () => timers.forEach((callback) => callback()) };
}

test('only desktop Macs use the Mac WeChat scheme', () => {
  for (const [visitor, expected] of [
    [{ userAgentData: { platform: 'macOS' }, maxTouchPoints: 0 }, 'xweixin://'],
    [{ platform: 'MacIntel', maxTouchPoints: 0 }, 'xweixin://'],
    [{ platform: 'MacIntel', maxTouchPoints: 5 }, 'weixin://'],
    [{ platform: 'iPhone' }, 'weixin://'],
    [{ userAgentData: { platform: 'Android' } }, 'weixin://'],
    [{ platform: 'Win32' }, 'weixin://'],
    [{ platform: 'Linux x86_64' }, 'weixin://'],
  ]) {
    assert.equal(setup(visitor).app.href, expected, JSON.stringify(visitor));
  }
});

test('the app link keeps native navigation and offers help without leaking it on reopen', () => {
  const { trigger, dialog, app, help, flush } = setup({ platform: 'MacIntel' });
  const click = (element) => element.dispatchEvent(new Event('click', { cancelable: true }));
  assert.equal(click(trigger), false);
  assert.ok(dialog.open);
  assert.equal(click(app), true);
  assert.ok(help.hidden);
  flush();
  assert.equal(help.hidden, false);
  dialog.close();
  click(trigger);
  assert.ok(help.hidden);
  click(app);
  dialog.close();
  click(trigger);
  flush();
  assert.ok(help.hidden);
});
