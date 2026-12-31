import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { setTimeout as delay } from 'node:timers/promises'

const [api, apk] = process.argv.slice(2)
const appId = 'io.github.grizmo2610.werewolf'
const output = `test-results/android-api-${api}`
const homeText = 'Trợ lý cho quản trò, chơi cả khi không có mạng'
const updateText = 'Cập nhật Android System WebView'
const timeoutMs = 15_000
let socket
let port
let pageUrl
let messageId = 0

const adb = (...args) => execFileSync('adb', args, { timeout: 30_000, maxBuffer: 16 * 1024 * 1024 })
const shell = (...args) => adb('shell', ...args).toString()
const annotation = (level, message) => process.stdout.write(
  `::${level}::API ${api}: ${String(message).replaceAll('%', '%25').replaceAll('\r', '%0D').replaceAll('\n', '%0A')}\n`,
)

async function check(label, run) {
  try {
    await run()
    annotation('notice', label)
  } catch (error) {
    annotation('error', shortLine(`${label}: ${error.message}`))
    await diagnoseFailure()
    throw error
  }
}

async function waitFor(label, condition) {
  const end = Date.now() + timeoutMs
  let lastError
  do {
    try {
      const result = await condition()
      if (result) return result
    } catch (error) {
      lastError = error
    }
    await delay(250)
  } while (Date.now() < end)
  throw new Error(`Timed out waiting for ${label}`, { cause: lastError })
}

function connect(url) {
  return new Promise((resolve, reject) => {
    const connection = new WebSocket(url)
    function fail() {
      clearTimeout(timer)
      connection.close()
      reject(new Error('Could not connect to the WebView'))
    }
    const timer = setTimeout(fail, 2000)
    connection.addEventListener('open', () => {
      clearTimeout(timer)
      socket = connection
      resolve()
    }, { once: true })
    connection.addEventListener('error', fail, { once: true })
  })
}

function disconnect() {
  socket?.close()
  socket = undefined
  if (port) adb('forward', '--remove', `tcp:${port}`)
  port = pageUrl = undefined
}

function cdp(method, params) {
  const connection = socket
  const id = ++messageId
  return new Promise((resolve, reject) => {
    function finish(error, result) {
      clearTimeout(timer)
      connection.removeEventListener('message', receive)
      if (error) reject(error)
      else resolve(result)
    }
    function receive(event) {
      const reply = JSON.parse(event.data)
      if (reply.id !== id) return
      finish(reply.error && new Error(reply.error.message), reply.result)
    }
    const timer = setTimeout(() => finish(new Error(`No reply to ${method}`)), 4000)
    connection.addEventListener('message', receive)
    try {
      connection.send(JSON.stringify({ id, method, params }))
    } catch (error) {
      finish(error)
    }
  })
}

async function evaluateExpression(expression) {
  const response = await cdp('Runtime.evaluate', {
    expression,
    returnByValue: true,
  })
  if (response.exceptionDetails) {
    throw new Error(response.exceptionDetails.exception?.description ?? response.exceptionDetails.text)
  }
  if (response.wasThrown) throw new Error(response.result.description)
  return response.result.value
}

const evaluate = (fn, ...args) => evaluateExpression(`(${fn})(...${JSON.stringify(args)})`)

// Keep this expression compatible with the stock WebView, including the errorPath page.
const readPage = () => evaluateExpression(
  '({ url: location.href, text: document.body ? document.body.innerText : "" })',
)

async function launch() {
  const result = shell('am', 'start', '-W', '-n', `${appId}/.MainActivity`)
  if (!result.includes('Status: ok')) throw new Error(result)
}

const processId = () => shell('pidof', appId).trim().split(/\s+/)[0]
const foregroundWindow = () => shell('dumpsys', 'window').match(/^.*\bmCurrentFocus=.+/m)?.[0]
function resumedActivity() {
  const activities = shell('dumpsys', 'activity', 'activities')
  return activities.match(/^.*\btopResumedActivity\s*[:=]\s*ActivityRecord\{.+/m)?.[0] ??
    activities.match(/^.*\bm?ResumedActivity\s*[:=]\s*ActivityRecord\{.+/m)?.[0]
}

const waitForBackground = () => waitFor('another activity to resume', () => {
  const activity = resumedActivity()
  return activity && !activity.includes(`${appId}/`)
})
const waitForApp = () => waitFor('the app activity to resume', () => resumedActivity()?.includes(`${appId}/`))

const noCrash = () => {
  const log = adb('logcat', '-b', 'crash', '-d').toString()
  if (log.includes(`Process: ${appId},`)) throw new Error('App crashed. See logcat.txt.')
  if (!processId()) throw new Error('App process stopped')
}

async function findPage() {
  if (!port) {
    const pid = processId()
    if (!pid) return
    port = adb('forward', 'tcp:0', `localabstract:webview_devtools_remote_${pid}`).toString().trim()
  }
  const response = await fetch(`http://127.0.0.1:${port}/json/list`, { signal: AbortSignal.timeout(2000) })
  const pages = (await response.json()).filter((page) => page.type === 'page')
  const page = pages.find((page) => /^https?:/.test(page.url))
  pageUrl = (page ?? pages[0])?.url
  return page?.webSocketDebuggerUrl
}

async function attach() {
  const url = await waitFor('the WebView page', findPage)
  await connect(url)
}

function visibleText() {
  const path = '/sdcard/werewolf-smoke.xml'
  const result = shell('uiautomator', 'dump', path)
  if (!result.includes('dumped to:')) throw new Error(result.trim())
  const xml = shell('cat', path)
  return [...xml.matchAll(/<node\b[^>]+>/g)]
    .filter(([node]) => node.includes(`package="${appId}"`))
    .flatMap(([node]) => [...node.matchAll(/\s(?:text|content-desc)="([^"]+)"/g)].map(([, value]) => value))
    .join('\n')
}

async function startupText() {
  if (api === '35') return (await readPage()).text
  // Older WebViews can expose the rendered page to accessibility even if CDP is unavailable.
  const page = await probeWebView()
  if (page?.text.includes(homeText) || page?.text.includes(updateText)) return page.text
  return visibleText()
}

async function probeWebView() {
  return bestEffort(async () => {
    if (socket?.readyState !== WebSocket.OPEN) {
      const url = await findPage()
      if (!url) return
      await connect(url)
    }
    return readPage()
  })
}

const shortLine = (value) => String(value).replace(/\s+/g, ' ').trim().slice(0, 240)

async function bestEffort(read) {
  try {
    return await read()
  } catch {
    return undefined
  }
}

async function diagnoseFailure() {
  const [window, activity, provider, page, log] = await Promise.all([
    bestEffort(foregroundWindow),
    bestEffort(resumedActivity),
    bestEffort(() => shell('dumpsys', 'webviewupdate').match(/^.*Current WebView package.*$/m)?.[0]),
    probeWebView(),
    bestEffort(() => adb('logcat', '-d', '-t', '3000', '-v', 'brief').toString()),
  ])
  const text = (page?.text?.trim() || await bestEffort(visibleText))?.split('\n')[0]
  const relevant = log?.split('\n').filter((line) =>
    /minimizeApp|moveTaskToBack|webview-update|net::ERR_|AndroidRuntime|webview version|WebViewFactory|chromium.*(?:CONSOLE|ERROR)/i.test(line) ||
    (line.includes(appId) && /ActivityTaskManager|ActivityManager|Capacitor/.test(line)),
  ).slice(-3) ?? []
  for (const line of [
    `Focus: ${window?.trim() || 'unavailable'}`,
    `Activity: ${activity?.trim() || 'unavailable'}`,
    provider ?? 'Current WebView package: unavailable',
    `Page: ${shortLine(page?.url || pageUrl || 'unavailable').slice(0, 100)} | Text: ${text?.trim() || 'unavailable'}`,
    ...(relevant.length ? relevant : ['Logcat: no matching lines']),
  ]) annotation('notice', shortLine(line))
}

const screenshot = (name) => writeFileSync(`${output}/${name}.png`, adb('exec-out', 'screencap', '-p'))
const hasText = (label) => evaluate((text) => document.body?.innerText.includes(text), label)
const expectText = (label) => waitFor(label, () => hasText(label))
const back = () => shell('input', 'keyevent', 'KEYCODE_BACK')

function click(label, selector = 'button') {
  return waitFor(`button ${label}`, () => evaluate((name, query) => {
    const element = [...document.querySelectorAll(query)].find((button) =>
      (button.getAttribute('aria-label') || button.textContent.trim()) === name &&
      button.getClientRects().length && !button.disabled && !button.closest('[inert]'))
    if (!element) return false
    element.click()
    return true
  }, label, selector))
}

async function createGame(checkSetupBack = false) {
  await click('Ván mới')
  await expectText('Bước 1/4')
  if (checkSetupBack) {
    back()
    await expectText(homeText)
    await click('Ván mới')
    await expectText('Bước 1/4')
  }
  await evaluate((names) => {
    const fields = [...document.querySelectorAll('input[placeholder="Tên người chơi"]')]
    if (fields.length !== names.length) throw new Error('Unexpected number of player fields')
    const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set
    fields.forEach((field, index) => {
      setValue.call(field, names[index])
      field.dispatchEvent(new Event('input', { bubbles: true }))
    })
  }, ['Bình', 'An', 'Chi', 'Dũng'])
  await click('Tiếp theo')
  await expectText('Bước 2/4')
  if (checkSetupBack) {
    back()
    await expectText('Bước 1/4')
    await click('Tiếp theo')
  }
  await expectText('Bước 2/4')
  await click('Tiếp theo')
  await expectText('Bước 3/4')
  await click('Thêm Dân thường')
  await click('Thêm Dân thường')
  await click('Tiếp theo')
  await expectText('Bước 4/4')
  await click('Bắt đầu ván')
  await expectText('Phát vai trò')
}

async function checkHomeBack() {
  await waitForApp()
  const pid = processId()
  back()
  await waitForBackground()
  noCrash()
  if (processId() !== pid) throw new Error('App process changed after Back')
  await launch()
  await waitForApp()
  await expectText(homeText)
}

async function checkGameBack() {
  await click('Bảng điều khiển')
  await click('Hủy ván', 'dialog[open] button')
  await expectText('Hủy ván này?')
  back()
  await waitFor('only the drawer to remain open', () => evaluate(() =>
    document.querySelectorAll('dialog[open]').length === 1))
  back()
  await waitFor('the drawer to close', () => evaluate(() => !document.querySelector('dialog[open]')))
  await expectText('Phát vai trò')
  back()
  await expectText(homeText)
}

async function checkHistoryBack() {
  await click('Tiếp tục')
  await click('Bảng điều khiển')
  await click('Hủy ván', 'dialog[open] button')
  await expectText('Hủy ván này?')
  await click('Hủy ván', 'dialog[open]:not(.drawer) button')
  await click('Về trang chủ')
  await click('Lịch sử')
  await waitFor('the cancelled game', () => evaluate(() => {
    const game = document.querySelector('button[id^="game-"]')
    if (!game?.textContent.includes('Ván đã hủy')) return false
    game.click()
    return true
  }))
  await expectText('Về lịch sử')
  back()
  await waitFor('the history list', () => evaluate(() => Boolean(document.querySelector('button[id^="game-"]'))))
  back()
  await expectText(homeText)
}

async function assertSecureWindow() {
  await waitFor('FLAG_SECURE on the app window', () => {
    const windows = shell('dumpsys', 'window', 'windows').split(/^\s*Window #\d+ /m)
    return windows.some((window) => window.split('\n')[0].includes(`${appId}/`) &&
      /\b(?:fl|flags)=[^\n]*\bSECURE\b/.test(window))
  })
}

async function touchButton(label, duration = 0) {
  const { x, y } = await waitFor(`touch button ${label}`, () => evaluate((name) => {
    const button = [...document.querySelectorAll('button')].find((element) =>
      (element.getAttribute('aria-label') || element.textContent.trim()) === name && element.getClientRects().length)
    if (!button) return null
    button.scrollIntoView({ block: 'center' })
    const { left, top, width, height } = button.getBoundingClientRect()
    return { x: left + width / 2, y: top + height / 2 }
  }, label))
  await cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
  if (duration > 0) await delay(duration)
  await cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
}

async function showDetails() {
  // A fresh pointer press clears the release guard left by returning to the host.
  await touchButton('Bảng điều khiển')
  await click('Xem lại thẻ', 'dialog[open] button')
  await click('1Bình')
  await touchButton('Giữ để xem', 450)
  await click('Xem chi tiết')
  await waitFor('role details', () => evaluate(() => Boolean(document.querySelector('dialog[open]'))))
}

async function api35Checks() {
  await check('Created a game and Back stepped through setup to home (L5)', async () => {
    await createGame(true)
    screenshot('02-game')
  })
  await check('Back closed the confirmation and drawer, then returned to home (L5)', checkGameBack)
  await check('Back on home put the running app in the background (L5)', checkHomeBack)
  await check('Force-stop and reopen retained the active game', async () => {
    disconnect()
    shell('am', 'force-stop', appId)
    await launch()
    await attach()
    await expectText(homeText)
    await click('Tiếp tục')
    await expectText('Phát vai trò')
    back()
    await expectText(homeText)
  })
  await check('Back moved from history detail to the list, then home (L5)', checkHistoryBack)
  await check('The player handover and role details used a secure Android window (L2)', async () => {
    await createGame()
    await click('Bắt đầu phát')
    await expectText('Đưa máy cho')
    await assertSecureWindow()
    for (const name of ['Bình', 'An', 'Chi', 'Dũng']) {
      await click(`Tôi là ${name}`)
      await touchButton('Giữ để xem', 450)
      if (await hasText('Xem chi tiết')) throw new Error('Role details were available during dealing')
      await click('Chuyển máy')
    }
    await touchButton('Quản trò: giữ để mở', 1200)
    await showDetails()
    await assertSecureWindow()
  })
  await check('Back from role details returned to the locked handover (L5)', async () => {
    back()
    await expectText('Trả máy cho')
    await waitFor('the role details to close', () => evaluate(() => !document.querySelector('dialog[open]')))
    await assertSecureWindow()
  })
  await check('Backgrounding the app hid role details and locked the handover (L3)', async () => {
    await touchButton('Quản trò: giữ để mở', 1200)
    await showDetails()
    shell('input', 'keyevent', 'KEYCODE_HOME')
    await waitForBackground()
    await launch()
    await expectText('Trả máy cho')
    await assertSecureWindow()
  })
}

try {
  mkdirSync(output, { recursive: true })
  // Fresh emulator images may still be in setup mode, which blocks switching to the launcher.
  bestEffort(() => adb('shell', 'settings put global device_provisioned 1; settings put secure user_setup_complete 1'))
  // A hung emulator launcher raises a dialog that steals the Back key; crashes are still caught through logcat.
  bestEffort(() => adb('shell', 'settings put global hide_error_dialogs 1; am broadcast -a android.intent.action.CLOSE_SYSTEM_DIALOGS'))
  await check('APK installed', () => adb('install', '-r', apk))
  await check('App opened without crashing', async () => {
    try {
      adb('logcat', '-b', 'crash', '-c')
    } catch (error) {
      annotation('warning', `Could not clear the crash log: ${error.message}`)
    }
    await launch()
    noCrash()
  })
  await check(api === '35' ? 'Vietnamese home screen appeared' : 'Home screen or WebView update message appeared', async () => {
    if (api === '35') await attach()
    await waitFor('a supported startup screen', async () => {
      const text = await startupText()
      return text.includes(homeText) || (api === '26' && text.includes(updateText))
    })
    screenshot('01-startup')
  })
  if (api === '35') await api35Checks()
  await check('App remained running with no crash log', noCrash)
} catch {
  process.exitCode = 1
} finally {
  try {
    writeFileSync(`${output}/logcat.txt`, adb('logcat', '-d', '-b', 'all', '-t', '3000'))
    if (process.exitCode) screenshot('99-failure')
    disconnect()
    annotation('notice', 'Emulator diagnostics saved')
  } catch (error) {
    annotation('error', `Could not save emulator diagnostics: ${error.message}`)
    process.exitCode = 1
  }
}
