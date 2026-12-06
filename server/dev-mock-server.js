// Local-only stand-in for contact.php, used purely to test the frontend's
// fetch/loading/success/error handling during `npm run dev`. Mirrors the
// same JSON contract as the real PHP endpoint (see contact.php) but keeps
// submissions in memory instead of MySQL — nothing here gets deployed.
import { createServer } from 'node:http'

const submissions = []
const subscribers = new Set()
const recentIps = new Map()
const PORT = 8788

const server = createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  if (req.method === 'OPTIONS') {
    res.writeHead(204)
    return res.end()
  }

  if (req.url === '/api/newsletter.php' && req.method === 'POST') {
    // Stand-in for newsletter.php: same JSON contract, subscribers kept in memory.
    let nbody = ''
    for await (const chunk of req) nbody += chunk
    let nin
    try {
      nin = JSON.parse(nbody)
    } catch {
      res.writeHead(400, { 'Content-Type': 'application/json' })
      return res.end(JSON.stringify({ error: 'Invalid request body' }))
    }
    if (nin.website) {
      res.writeHead(200, { 'Content-Type': 'application/json' })
      return res.end(JSON.stringify({ success: true }))
    }
    const nemail = String(nin.email || '').trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nemail) || nemail.length > 255) {
      res.writeHead(422, { 'Content-Type': 'application/json' })
      return res.end(JSON.stringify({ error: 'Please enter a valid email.' }))
    }
    subscribers.add(nemail)
    console.log(`[dev-mock-server] newsletter signup #${subscribers.size}: ${nemail}`)
    res.writeHead(200, { 'Content-Type': 'application/json' })
    return res.end(JSON.stringify({ success: true }))
  }

  if (req.url !== '/api/contact.php' || req.method !== 'POST') {
    res.writeHead(404, { 'Content-Type': 'application/json' })
    return res.end(JSON.stringify({ error: 'Not found' }))
  }

  let body = ''
  for await (const chunk of req) body += chunk

  let input
  try {
    input = JSON.parse(body)
  } catch {
    res.writeHead(400, { 'Content-Type': 'application/json' })
    return res.end(JSON.stringify({ error: 'Invalid request body' }))
  }

  if (input.website) {
    // Honeypot tripped — pretend success, matching contact.php's behavior.
    res.writeHead(200, { 'Content-Type': 'application/json' })
    return res.end(JSON.stringify({ success: true }))
  }

  const name = String(input.name || '').trim()
  const email = String(input.email || '').trim()
  const organization = String(input.organization || '').trim()
  const message = String(input.message || '').trim()
  const errors = []
  if (!name || name.length > 255) errors.push('name')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 255) errors.push('email')
  if (organization.length > 255) errors.push('organization')
  if (!message || message.length > 5000) errors.push('message')

  if (errors.length) {
    res.writeHead(422, { 'Content-Type': 'application/json' })
    return res.end(JSON.stringify({ error: 'Please check the highlighted fields.', fields: errors }))
  }

  const ip = req.socket.remoteAddress || 'unknown'
  const lastSubmit = recentIps.get(ip)
  if (lastSubmit && Date.now() - lastSubmit < 30_000) {
    res.writeHead(429, { 'Content-Type': 'application/json' })
    return res.end(JSON.stringify({ error: 'Please wait a moment before sending again.' }))
  }
  recentIps.set(ip, Date.now())

  submissions.push({ name, email, organization, message, ip, createdAt: new Date().toISOString() })
  console.log(`[dev-mock-server] stored submission #${submissions.length}:`, { name, email, organization, message })
  console.log(
    `[dev-mock-server] would email hello@santaluzfilms.com now (Reply-To: ${name} <${email}>) — real mail() only runs on the deployed PHP`
  )

  res.writeHead(200, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify({ success: true }))
})

server.listen(PORT, () => {
  console.log(`[dev-mock-server] listening on http://localhost:${PORT}`)
})
