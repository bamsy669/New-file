const CHAT_ID =
  import.meta.env.VITE_TELEGRAM_CHAT_ID ||
  import.meta.env.TELEGRAM_CHAT_ID ||
  '7981290286'

function formatMessage(payload) {
  const date = new Date().toLocaleString('ru-RU', { timeZone: 'Asia/Bishkek' })

  if (payload.type === 'report') {
    return [
      '?? <b>АЙЛЫК ОТЧЕТ — AUTO PARTS</b>',
      '',
      `?? <b>Ай:</b> ${payload.month || '—'}`,
      `?? <b>Төлөгөн адамдар:</b> ${payload.people || 0} адам`,
      `?? <b>Жалпы сумма:</b> ${Number(payload.total || 0).toLocaleString()} сом`,
      '',
      `?? <b>Жөнөтүлгөн убакыт:</b> ${date}`,
    ].join('\n')
  }

  if (payload.type === 'booking') {
    return [
      '?? <b>ЖАҢЫ БРОНДОО — AUTO PARTS</b>',
      '',
      `?? <b>Күн:</b> ${payload.date || '—'}`,
      `?? <b>Убакыт:</b> ${payload.time || '—'}`,
      '',
      `?? <b>Жазылган убакыт:</b> ${date}`,
    ].join('\n')
  }

  if (payload.type === 'order') {
    const itemLines = (payload.items || [])
      .map(i => `  • ${i.name} ? ${i.qty} = ${(i.price * i.qty).toLocaleString()} сом`)
      .join('\n')

    return [
      '?? <b>ЖАҢЫ БУЙРУТМА — AUTO PARTS</b>',
      '',
      `?? <b>Аты:</b> ${payload.name || '—'}`,
      `?? <b>Телефон:</b> ${payload.phone || '—'}`,
      `?? <b>Email:</b> ${payload.email || '—'}`,
      `?? <b>Дарек:</b> ${payload.address || '—'}`,
      '',
      '?? <b>Товарлар:</b>',
      itemLines || '  —',
      '',
      `?? <b>Жалпы:</b> ${Number(payload.total || 0).toLocaleString()} сом`,
      `?? <b>Убакыт:</b> ${date}`,
    ].join('\n')
  }

  if (payload.type === 'review') {
    return [
      '? <b>ЖАҢЫ ПИКИР — AUTO PARTS</b>',
      '',
      `?? <b>Аты:</b> ${payload.name || '—'}`,
      `?? <b>Баа:</b> ${'?'.repeat(Number(payload.rating) || 5)}`,
      `?? <b>Пикир:</b> ${payload.text || '—'}`,
      `?? <b>Убакыт:</b> ${date}`,
    ].join('\n')
  }

  if (payload.type === 'contact') {
    return [
      '?? <b>БАЙЛАНЫШ — AUTO PARTS</b>',
      '',
      `?? <b>Аты:</b> ${payload.name || '—'}`,
      `?? <b>Email:</b> ${payload.email || '—'}`,
      `?? <b>Кабар:</b> ${payload.message || '—'}`,
      `?? <b>Убакыт:</b> ${date}`,
    ].join('\n')
  }

  return [
    '?? <b>AUTO PARTS</b>',
    '',
    Object.entries(payload)
      .filter(([k]) => k !== 'type')
      .map(([k, v]) => `<b>${k}:</b> ${typeof v === 'object' ? JSON.stringify(v) : v}`)
      .join('\n'),
    `?? ${date}`,
  ].join('\n')
}

export async function sendTelegram(payload) {
  const text = formatMessage(payload)

  // Vite proxy аркылуу жөнөтөт (CORS маселеси жок)
  const response = await fetch('/tgapi/sendMessage', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: CHAT_ID,
      text,
      parse_mode: 'HTML',
    }),
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok || !data.ok) {
    throw new Error(data.description || 'Telegramга жөнөтүү ишке ашкан жок.')
  }

  return data
}
