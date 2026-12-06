import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import basicSsl from '@vitejs/plugin-basic-ssl'

// While a temporary public link is open (TUNNEL=1), ask for a username and
// password before serving anything, so only people who were given the
// password can see the unpublished site. Credentials are printed once at start.
function tunnelPassword() {
  const user = 'santaluz'
  const pass = process.env.TUNNEL_PASS || Math.random().toString(36).slice(2, 8) + Math.random().toString(36).slice(2, 6)
  const expected = 'Basic ' + Buffer.from(`${user}:${pass}`).toString('base64')
  const guard = (req, res, next) => {
    if (req.headers.authorization === expected) return next()
    res.statusCode = 401
    res.setHeader('WWW-Authenticate', 'Basic realm="Santa Luz (preview)"')
    res.end('Password required')
  }
  const banner = () => console.log(`\n  [tunnel] user: ${user}   password: ${pass}\n`)
  return {
    name: 'tunnel-password',
    configureServer(server) { banner(); server.middlewares.use(guard) },
    configurePreviewServer(server) { banner(); server.middlewares.use(guard) },
  }
}

// https://vite.dev/config/
export default defineConfig({
  // `npm run dev:lan` sets HTTPS=1: phones with HTTPS-Only mode refuse plain
  // http://, so the LAN dev server serves a self-signed certificate (the device
  // shows a one-time warning to accept).
  plugins: [
    react(),
    tailwindcss(),
    ...(process.env.HTTPS ? [basicSsl()] : []),
    // TUNNEL_NOAUTH=1 leaves the temporary link open (no password).
    ...(process.env.TUNNEL && !process.env.TUNNEL_NOAUTH ? [tunnelPassword()] : []),
  ],
  preview: {
    // `npm run preview:tunnel`: same reason as server.allowedHosts below.
    allowedHosts: process.env.TUNNEL ? true : undefined,
  },
  server: {
    // `npm run dev:tunnel` (TUNNEL=1) is reached through a temporary public URL
    // whose hostname changes every time, so Vite's host check must be off.
    allowedHosts: process.env.TUNNEL ? true : undefined,
    proxy: {
      // In production this path is served by server/contact.php on Hostinger.
      // In dev, forward to the local mock server (see server/dev-mock-server.js)
      // so the contact form's fetch/loading/error states can be tested for real.
      '/api': 'http://localhost:8788',
    },
  },
})
