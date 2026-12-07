import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

// 实际 Chrome 通过原生鼠标和键盘输入游玩，不注入或改写谜题状态。
const root = resolve(import.meta.dirname, '..');
const browserPort = 9367;
const profile = resolve(tmpdir(), `lost-tide-chrome-${Date.now()}`);
const chromePath = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const child = spawn(chromePath, [
  '--headless=new', '--disable-gpu', '--disable-extensions', '--disable-background-networking',
  '--disable-component-update', '--disable-sync', '--no-first-run', '--no-default-browser-check',
  `--remote-debugging-port=${browserPort}`, `--user-data-dir=${profile}`, '--window-size=1280,800', 'about:blank',
], { stdio: 'ignore', windowsHide: true });
child.on('error', (error) => { console.error(error.message); process.exitCode = 1; });
const delay = (ms) => new Promise((done) => setTimeout(done, ms));
let socket;
let nextId = 0;
const pending = new Map();
const errors = [];
const requests = [];
const checks = [];
const artifacts = resolve(root, 'artifacts');
mkdirSync(artifacts, { recursive: true });
mkdirSync(resolve(root, 'screenshots'), { recursive: true });

async function command(method, params = {}) {
  const id = ++nextId;
  return new Promise((done, fail) => {
    const timeout = setTimeout(() => { pending.delete(id); fail(new Error(`Chrome command timed out: ${method}`)); }, 10000);
    pending.set(id, { done, fail, timeout });
    socket.send(JSON.stringify({ id, method, params }));
  });
}
async function evaluate(expression) {
  const result = await command('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text + ': ' + result.exceptionDetails.exception?.description);
  return result.result.value;
}
async function until(expression, message) {
  const start = Date.now();
  while (Date.now() - start < 8000) {
    if (await evaluate(expression)) return;
    await delay(40);
  }
  throw new Error(message);
}
async function snapshot() { return evaluate('TideGame.snapshot()'); }
async function click(selector) {
  const point = await evaluate(`(() => {
    const element = document.querySelector(${JSON.stringify(selector)});
    if (!element || element.disabled) return null;
    element.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    const box = element.getBoundingClientRect();
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  })()`);
  assert.ok(point, `可点击元素存在：${selector}`);
  await command('Input.dispatchMouseEvent', { type: 'mouseMoved', ...point });
  await command('Input.dispatchMouseEvent', { type: 'mousePressed', ...point, button: 'left', clickCount: 1 });
  await command('Input.dispatchMouseEvent', { type: 'mouseReleased', ...point, button: 'left', clickCount: 1 });
  await delay(45);
}
async function key(keyName) {
  const codes = { Enter: 13, Tab: 9, Escape: 27, j: 74, h: 72, m: 77, ' ': 32 };
  const code = keyName.length === 1 ? 'Key' + keyName.toUpperCase() : keyName;
  await command('Input.dispatchKeyEvent', { type: 'keyDown', key: keyName, code, windowsVirtualKeyCode: codes[keyName] || 0, text: keyName === 'Enter' ? '\r' : undefined });
  await command('Input.dispatchKeyEvent', { type: 'keyUp', key: keyName, code, windowsVirtualKeyCode: codes[keyName] || 0 });
  await delay(25);
}
async function keyboardClick(selector) {
  for (let i = 0; i < 45; i++) {
    if (await evaluate(`document.activeElement?.matches(${JSON.stringify(selector)})`)) { await key('Enter'); return; }
    await key('Tab');
  }
  throw new Error(`Tab 无法到达：${selector}`);
}
async function record(name, predicate) {
  assert.ok(await predicate(), name); checks.push(name); console.log('PASS ' + name);
}
async function capture(name, submitted = true) {
  await command('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 4, y: 4 });
  await delay(350);
  const image = await command('Page.captureScreenshot', { format: 'jpeg', quality: 88, captureBeyondViewport: false, fromSurface: true });
  const bytes = Buffer.from(image.data, 'base64');
  if (submitted) assert.ok(bytes.length <= 262144, `${name} 截图未超过 256 KiB`);
  writeFileSync(resolve(root, submitted ? 'screenshots' : 'artifacts', name), bytes);
  console.log(`SCREENSHOT ${name} ${bytes.length} bytes`);
}

try {
  let tabs;
  for (let i = 0; i < 60; i++) {
    try { tabs = await (await fetch(`http://127.0.0.1:${browserPort}/json/list`)).json(); if (tabs.length) break; }
    catch { /* Chrome 启动阶段短暂等待。 */ }
    await delay(100);
  }
  assert.ok(tabs?.length, 'Chrome 调试连接可用');
  socket = new WebSocket(tabs.find((tab) => tab.type === 'page').webSocketDebuggerUrl);
  await new Promise((done, fail) => { socket.addEventListener('open', done, { once: true }); socket.addEventListener('error', fail, { once: true }); });
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const item = pending.get(message.id); clearTimeout(item.timeout); pending.delete(message.id);
      if (message.error) item.fail(new Error(JSON.stringify(message.error))); else item.done(message.result);
    }
    if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails);
    if (message.method === 'Network.requestWillBeSent') requests.push(message.params.request.url);
  });
  await command('Runtime.enable'); await command('Network.enable'); await command('Page.enable');
  await command('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  await command('Page.navigate', { url: pathToFileURL(resolve(root, 'game/index.html')).href });
  await until('Boolean(window.TideGame)', '游戏未启动');
  await record('file:// 直接启动，初始物品为信与红线', async () => (await snapshot()).inventory.join(',') === 'letter,thread');
  await record('桌面视口无横向或纵向溢出', () => evaluate('document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight'));
  await capture('01-post-office.jpg');
  await click('[data-hotspot="morrow"]');
  await record('显影前交谈不会提前发放物品', async () => !(await snapshot()).met);
  await click('[data-item="thread"]'); await click('[data-hotspot="lamp"]');
  await record('错误物品不会改变显影状态', async () => !(await snapshot()).warmed && (await snapshot()).inventory.includes('thread'));
  await key('Escape');
  await click('[data-item="letter"]'); await click('[data-hotspot="lamp"]');
  await record('使用显影灯揭示地址', async () => (await snapshot()).warmed);
  await click('[data-hotspot="morrow"]');
  await record('管理员记住收信人并发放邮票与钥匙', async () => (await snapshot()).met && (await snapshot()).inventory.includes('key') && (await snapshot()).inventory.includes('stamp'));
  await click('[data-scene="pier"]'); await click('[data-hotspot="plaque"]');
  await record('石刻线索写入手记', async () => (await snapshot()).clueRead);
  await capture('02-tide-carving.jpg');
  await click('[data-hotspot="shell"]'); await click('[data-hotspot="shell"]');
  await record('海螺只能拾取一次', async () => (await snapshot()).inventory.filter((id) => id === 'shell').length === 1);
  await click('[data-scene="chamber"]'); await click('[data-item="shell"]'); await click('[data-hotspot="bell"]');
  await record('锁着的潮钟拒绝安装海螺', async () => !(await snapshot()).shellInstalled);
  await key('Escape'); await click('[data-item="key"]'); await click('[data-hotspot="bell"]');
  await click('[data-item="thread"]'); await click('[data-hotspot="bell"]');
  await record('没有海螺时不消耗红线', async () => !(await snapshot()).tied && (await snapshot()).inventory.includes('thread'));
  await key('Escape'); await click('[data-item="shell"]'); await click('[data-hotspot="bell"]');
  await click('[data-item="thread"]'); await click('[data-hotspot="bell"]');
  await record('钥匙、海螺和红线修好潮钟', async () => { const s = await snapshot(); return s.unlocked && s.shellInstalled && s.tied && !s.inventory.includes('thread') && !s.inventory.includes('shell'); });
  await click('[data-hotspot="dial"]'); await click('#ringButton');
  await record('错误旋律不会解开投递窗', async () => !(await snapshot()).tuned && await evaluate('document.getElementById("tuning").open'));
  for (let i = 0; i < 3; i++) await click(`#dials .dial:nth-child(${i + 1}) button:last-child`);
  await click('#ringButton');
  await record('芦苇、月亮、海浪的旋律唤醒潮汐', async () => (await snapshot()).tuned);
  await capture('03-tide-bell.jpg');
  await click('[data-scene="office"]'); await click('[data-item="letter"]'); await click('[data-hotspot="hatch"]');
  await record('未贴邮票的信不能寄出', async () => !(await snapshot()).sent);
  await key('Escape'); await click('[data-item="stamp"]'); await click('[data-item="letter"]');
  await record('邮票与信正确组合', async () => (await snapshot()).stamped && !(await snapshot()).inventory.includes('stamp'));
  await click('[data-item="letter"]'); await click('[data-hotspot="hatch"]');
  await until('document.getElementById("ending").open', '结局未出现');
  await record('鼠标游玩完整通关并显示结局', async () => (await snapshot()).sent);
  await capture('ending-modal.jpg', false);
  await click('#exploreButton'); await click('[data-hotspot="morrow"]');
  await capture('04-a-light-home.jpg');
  await record('通关后保留回执与钥匙，管理员记得投递', async () => (await snapshot()).inventory.join(',') === 'letter,key' && await evaluate('document.getElementById("dialogue").textContent.includes("Thank you, Wren")'));
  await command('Page.reload'); await until('Boolean(window.TideGame)', '刷新后游戏未恢复');
  await record('file:// 刷新恢复通关进度', async () => (await snapshot()).sent);
  await key('j');
  await record('J 打开手记且任务已完成', () => evaluate('document.getElementById("notebook").open && document.querySelectorAll("#notes .done").length === 5'));
  await key('Escape');
  await record('Escape 关闭手记', () => evaluate('!document.getElementById("notebook").open'));
  await click('#languageButton');
  await record('中文切换正确', () => evaluate('document.documentElement.lang === "zh-CN" && document.querySelector("h1").textContent === "潮汐失物局"'));
  await key('j'); await keyboardClick('#restartButton'); await keyboardClick('#cancelRestart');
  await record('取消重开不会丢失存档', async () => (await snapshot()).sent);
  await key('j'); await keyboardClick('#restartButton'); await keyboardClick('#confirmRestart');
  await record('确认重开恢复初始状态', async () => !(await snapshot()).sent && (await snapshot()).inventory.join(',') === 'letter,thread');
  // 第二局以真实 Tab/Enter 输入通关，并保留中文用于翻译验收。
  const k = keyboardClick;
  await k('[data-item="letter"]'); await k('[data-hotspot="lamp"]'); await k('[data-hotspot="morrow"]');
  await k('[data-scene="pier"]'); await k('[data-hotspot="plaque"]'); await k('[data-hotspot="shell"]');
  await k('[data-scene="chamber"]'); await k('[data-item="key"]'); await k('[data-hotspot="bell"]');
  await k('[data-item="shell"]'); await k('[data-hotspot="bell"]'); await k('[data-item="thread"]'); await k('[data-hotspot="bell"]');
  await k('[data-hotspot="dial"]');
  for (let i = 0; i < 3; i++) await k(`#dials .dial:nth-child(${i + 1}) button:last-child`);
  await k('#ringButton'); await k('[data-item="stamp"]'); await k('[data-item="letter"]');
  await k('[data-scene="office"]'); await k('[data-item="letter"]'); await k('[data-hotspot="hatch"]');
  await until('document.getElementById("ending").open', '键盘通关未显示结局');
  await record('中文模式仅用 Tab/Enter 完整通关', async () => (await snapshot()).sent && (await snapshot()).language === 'zh');
  await capture('ending-zh.jpg', false);
  await record('整个离线流程没有 HTTP(S) 请求', async () => requests.every((url) => !/^https?:/i.test(url)));
  await record('浏览器未出现未捕获异常', async () => errors.length === 0);
  const report = { browser: await command('Browser.getVersion'), viewport: { width: 1280, height: 800 }, source: 'file:// game/index.html', checks, requests, errors, result: 'passed' };
  writeFileSync(resolve(artifacts, 'playtest.json'), JSON.stringify(report, null, 2));
  console.log(`All ${checks.length} browser checks passed.`);
} catch (error) {
  console.error(error.stack);
  writeFileSync(resolve(artifacts, 'playtest-failure.json'), JSON.stringify({ error: error.stack, checks, errors, requests }, null, 2));
  if (socket?.readyState === WebSocket.OPEN) await capture('failure.jpg', false).catch(() => {});
  process.exitCode = 1;
} finally {
  if (socket?.readyState === WebSocket.OPEN) {
    await command('Browser.close').catch(() => {}); socket.close();
  }
  child.unref();
}
