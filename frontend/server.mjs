import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'

const root = path.dirname(fileURLToPath(import.meta.url))
const isProduction = process.env.NODE_ENV === 'production'

function loadEnvFile() {
  const envPath = path.join(root, '.env')
  if (!fs.existsSync(envPath)) return

  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^([^#=\s]+)\s*=\s*(.*)$/)
    if (!match || process.env[match[1]]) continue
    process.env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, '$2')
  }
}

loadEnvFile()

const ASSISTANT_LIMIT = 50
const assistantUsagePath = path.join(root, '.data', 'assistant-usage.json')
let assistantUsageRecords
let assistantUsageWrite = Promise.resolve()

const assistantMessages = {
  ky: {
    invalid: 'Сурооңузду 1–2000 белгинин ичинде жазыңыз.',
    limit: '50 суроо лимитине жеттиңиз. Эртең кайра кайрылыңыз.',
    unavailable: 'ИИ ассистент азырынча конфигурацияланган эмес. Сервердин AI_API_KEY жөндөөсүн текшериңиз.',
    failed: 'Жооп алуу мүмкүн болгон жок. Бир аздан кийин кайра аракет кылыңыз.',
  },
  ru: {
    invalid: 'Введите вопрос длиной от 1 до 2000 символов.',
    limit: 'Вы достигли лимита в 50 вопросов. Попробуйте снова завтра.',
    unavailable: 'ИИ-ассистент пока не настроен. Проверьте параметр AI_API_KEY на сервере.',
    failed: 'Не удалось получить ответ. Попробуйте позже.',
  },
  en: {
    invalid: 'Enter a question between 1 and 2000 characters.',
    limit: 'You have reached the 50-question limit. Please try again tomorrow.',
    unavailable: 'The AI assistant is not configured yet. Check the server AI_API_KEY setting.',
    failed: 'Could not get a response. Please try again later.',
  },
}

function assistantLanguage(value) {
  return ['ky', 'ru', 'en'].includes(value) ? value : 'ky'
}

function sendJson(response, status, data, headers = {}) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...headers,
  })
  response.end(JSON.stringify(data))
}

function getAssistantSession(request, response) {
  const sessionCookie = (request.headers.cookie || '')
    .split(';')
    .map(cookie => cookie.trim())
    .find(cookie => cookie.startsWith('ap_assistant_session='))
  const existingId = sessionCookie?.slice('ap_assistant_session='.length)
  if (existingId && /^[a-f0-9]{64}$/.test(existingId)) return existingId

  const sessionId = crypto.randomBytes(32).toString('hex')
  const secure = request.socket.encrypted ? '; Secure' : ''
  response.setHeader('Set-Cookie', `ap_assistant_session=${sessionId}; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000${secure}`)
  return sessionId
}

async function loadAssistantUsage() {
  if (assistantUsageRecords) return assistantUsageRecords
  try {
    const data = await fs.promises.readFile(assistantUsagePath, 'utf8')
    const parsed = JSON.parse(data)
    assistantUsageRecords = parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
    assistantUsageRecords = {}
  }
  return assistantUsageRecords
}

async function saveAssistantUsage(records) {
  assistantUsageWrite = assistantUsageWrite.catch(() => {}).then(async () => {
    await fs.promises.mkdir(path.dirname(assistantUsagePath), { recursive: true })
    const temporaryPath = `${assistantUsagePath}.tmp`
    await fs.promises.writeFile(temporaryPath, JSON.stringify(records), { mode: 0o600 })
    await fs.promises.rename(temporaryPath, assistantUsagePath)
  })
  await assistantUsageWrite
}

function assistantQuotaKey(sessionId) {
  return crypto.createHash('sha256').update(sessionId).digest('hex')
}

function getAssistantCount(records, key, day) {
  const entry = records[key]
  return entry?.day === day && Number.isInteger(entry.count) ? entry.count : 0
}

async function handleAssistantUsage(request, response) {
  if (request.method !== 'GET') {
    sendJson(response, 405, { error: 'Method not allowed' }, { Allow: 'GET' })
    return
  }
  try {
    const sessionId = getAssistantSession(request, response)
    const records = await loadAssistantUsage()
    const day = new Date().toISOString().slice(0, 10)
    const count = getAssistantCount(records, assistantQuotaKey(sessionId), day)
    sendJson(response, 200, { limit: ASSISTANT_LIMIT, used: count, remaining: Math.max(0, ASSISTANT_LIMIT - count) })
  } catch {
    sendJson(response, 500, { error: 'Could not load assistant quota' })
  }
}

async function handleAssistantChat(request, response) {
  if (request.method !== 'POST') {
    sendJson(response, 405, { error: 'Method not allowed' }, { Allow: 'POST' })
    return
  }

  const payload = await readJson(request).catch(() => null)
  const language = assistantLanguage(payload?.language)
  const question = typeof payload?.message === 'string' ? payload.message.trim() : ''
  const text = assistantMessages[language]
  if (!question || question.length > 2000) {
    sendJson(response, 400, { error: text.invalid })
    return
  }

  const apiKey = process.env.AI_API_KEY
  if (!apiKey) {
    sendJson(response, 503, { error: text.unavailable })
    return
  }

  let sessionId
  let records
  let usageKey
  let day
  let used
  try {
    sessionId = getAssistantSession(request, response)
    records = await loadAssistantUsage()
    usageKey = assistantQuotaKey(sessionId)
    day = new Date().toISOString().slice(0, 10)
    used = getAssistantCount(records, usageKey, day)
    if (used >= ASSISTANT_LIMIT) {
      sendJson(response, 429, { error: text.limit, limit: ASSISTANT_LIMIT, used, remaining: 0 })
      return
    }

    records[usageKey] = { day, count: used + 1 }
    for (const [key, record] of Object.entries(records)) {
      if (!record || record.day !== day) delete records[key]
    }
    await saveAssistantUsage(records)
  } catch {
    sendJson(response, 500, { error: text.failed })
    return
  }

  const history = Array.isArray(payload.history)
    ? payload.history.slice(-10).filter(item =>
      item && ['user', 'assistant'].includes(item.role) &&
      typeof item.content === 'string' && item.content.trim().length <= 2000
    ).map(item => ({ role: item.role, content: item.content.trim() }))
    : []
  const languageName = { ky: 'Kyrgyz', ru: 'Russian', en: 'English' }[language]
  const endpoint = process.env.AI_API_URL || 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions'
  const model = process.env.AI_MODEL || 'gemini-3.6-flash'
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 45_000)

  try {
    const aiResponse = await fetch(endpoint, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: `You are a helpful AI assistant for an auto parts store. Answer the user's questions clearly and use ${languageName} for every response. If you do not know a store-specific fact, say so instead of inventing it. Be helpful with general questions too.` },
          ...history,
          { role: 'user', content: question },
        ],
      }),
    })
    const data = await aiResponse.json()
    if (!aiResponse.ok) throw new Error('AI provider request failed')
    const answer = data?.choices?.[0]?.message?.content
    if (typeof answer !== 'string' || !answer.trim()) throw new Error('AI provider returned no answer')

    sendJson(response, 200, {
      answer: answer.trim(),
      limit: ASSISTANT_LIMIT,
      used: used + 1,
      remaining: Math.max(0, ASSISTANT_LIMIT - used - 1),
    })
  } catch {
    records[usageKey] = {
      day,
      count: Math.max(0, getAssistantCount(records, usageKey, day) - 1),
    }
    try {
      await saveAssistantUsage(records)
    } catch {
      sendJson(response, 500, { error: text.failed })
      return
    }
    sendJson(response, 502, { error: text.failed })
  } finally {
    clearTimeout(timeout)
  }
}

function readJson(request) {
  return new Promise((resolve, reject) => {
    let body = ''
    request.on('data', chunk => {
      body += chunk
      if (body.length > 100_000) {
        reject(new Error('Маалымат өтө чоң'))
        request.destroy()
      }
    })
    request.on('end', () => {
      try { resolve(body ? JSON.parse(body) : {}) } catch { reject(new Error('Туура эмес JSON формат')) }
    })
  })
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

function formatDate(value) {
  return new Intl.DateTimeFormat('ru-RU', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(value ? new Date(value) : new Date())
}

function formatTelegramMessage(payload) {
  const type = payload.type || 'message'
  if (type === 'order') {
    const items = Array.isArray(payload.items) ? payload.items : []
    const productLines = items.map((item, index) =>
      `${index + 1}. ${escapeHtml(item.name)} ? ${item.quantity || 1} — ${Number(item.price || 0).toLocaleString('ru-RU')} сом`
    ).join('\n')

    return [
      '<b>Новый заказ — Auto Parts</b>',
      '',
      `<b>Аты-жөнү:</b> ${escapeHtml(payload.name)}`,
      `<b>Gmail:</b> ${escapeHtml(payload.email)}`,
      `<b>Телефон:</b> ${escapeHtml(payload.phone)}`,
      `<b>Дарек:</b> ${escapeHtml(payload.address)}`,
      '',
      '<b>Товарлар:</b>',
      productLines || '-',
      '',
      `<b>Жалпы сумма:</b> ${Number(payload.total || 0).toLocaleString('ru-RU')} сом`,
      `<b>Күнү:</b> ${formatDate(payload.date)}`,
    ].join('\n')
  }

  if (type === 'review') {
    return [
      '<b>Жаңы пикир — Auto Parts</b>',
      '',
      `<b>Аты-жөнү:</b> ${escapeHtml(payload.name)}`,
      `<b>Баалоо:</b> ${escapeHtml(payload.rating)} / 5`,
      `<b>Пикир:</b> ${escapeHtml(payload.message)}`,
      `<b>Күнү:</b> ${formatDate(payload.date)}`,
    ].join('\n')
  }

  return [
    '<b>Жаңы билдирүү — Auto Parts</b>',
    '',
    `<b>Аты-жөнү:</b> ${escapeHtml(payload.name)}`,
    `<b>Телефон:</b> ${escapeHtml(payload.phone)}`,
    `<b>Gmail:</b> ${escapeHtml(payload.email)}`,
    `<b>Билдирүү:</b> ${escapeHtml(payload.message)}`,
    `<b>Күнү:</b> ${formatDate(payload.date)}`,
  ].join('\n')
}

async function handleTelegramApi(request, response) {
  if (request.method !== 'POST') {
    response.writeHead(405, { 'Content-Type': 'application/json' })
    response.end(JSON.stringify({ error: 'Метод колдонулбайт' }))
    return
  }

  const token = process.env.TELEGRAM_BOT_TOKEN
  const chatId = process.env.TELEGRAM_CHAT_ID
  if (!token || !chatId) {
    response.writeHead(503, { 'Content-Type': 'application/json' })
    response.end(JSON.stringify({ error: 'Telegram конфигурациясы орнотулган эмес. .env файлын текшериңиз.' }))
    return
  }

  try {
    const payload = await readJson(request)
    const message = formatTelegramMessage(payload)
    const telegramResponse = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text: message, parse_mode: 'HTML' }),
    })
    const telegramData = await telegramResponse.json()

    if (!telegramResponse.ok || !telegramData.ok) {
      throw new Error(telegramData.description || 'Telegramга жөнөтүүдө ката кетти')
    }

    response.writeHead(200, { 'Content-Type': 'application/json' })
    response.end(JSON.stringify({ ok: true }))
  } catch (error) {
    response.writeHead(500, { 'Content-Type': 'application/json' })
    response.end(JSON.stringify({ error: error.message || 'Telegramга жөнөтүү ишке ашкан жок' }))
  }
}

let vite
if (!isProduction) {
  const { createServer: createViteServer } = await import('vite')
  vite = await createViteServer({ root, server: { middlewareMode: true } })
}

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url || '/', `http://${request.headers.host || 'localhost'}`)

  if (url.pathname === '/api/telegram/send') {
    await handleTelegramApi(request, response)
    return
  }

  if (url.pathname === '/api/assistant/usage') {
    await handleAssistantUsage(request, response)
    return
  }

  if (url.pathname === '/api/assistant/chat') {
    await handleAssistantChat(request, response)
    return
  }

  if (vite) {
    vite.middlewares(request, response)
    return
  }

  const distPath = path.join(root, 'dist')
  const requestedPath = url.pathname === '/' ? 'index.html' : url.pathname.slice(1)
  let filePath = path.join(distPath, requestedPath)
  if (!filePath.startsWith(distPath)) {
    response.writeHead(403)
    response.end('Forbidden')
    return
  }
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) filePath = path.join(distPath, 'index.html')

  const ext = path.extname(filePath)
  const contentTypes = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
  }
  response.writeHead(200, { 'Content-Type': contentTypes[ext] || 'application/octet-stream' })
  fs.createReadStream(filePath).pipe(response)
})

const port = Number(process.env.PORT || 5173)
server.listen(port, '0.0.0.0', () => {
  console.log(`Auto Parts server running at http://localhost:${port}`)
})
