import { useEffect, useLayoutEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import Home from './pages/Home'
import Films from './pages/Films'
import Services from './pages/Services'
import About from './pages/About'
import Contact from './pages/Contact'
import { PAGES, pageUrl } from './seo'

// React Router keeps the previous page's scroll position on navigation, so a
// new page would open halfway down. Jump to the top on every route change.
function ScrollToTop() {
  const { pathname } = useLocation()
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

// The HTML of each page already carries its own title and description (search engines and
// link previews read those). When someone moves between pages inside the site, update the
// tab's title and the same tags so they always match the page on screen.
function PageMeta() {
  const { pathname } = useLocation()
  useEffect(() => {
    const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
    const { title, description } = PAGES[path] ?? PAGES['/']
    const url = pageUrl(PAGES[path] ? path : '/')
    document.title = title
    const set = (selector, attribute, value) => document.head.querySelector(selector)?.setAttribute(attribute, value)
    set('meta[name="description"]', 'content', description)
    set('link[rel="canonical"]', 'href', url)
    set('meta[property="og:title"]', 'content', title)
    set('meta[property="og:description"]', 'content', description)
    set('meta[property="og:url"]', 'content', url)
    set('meta[name="twitter:title"]', 'content', title)
    set('meta[name="twitter:description"]', 'content', description)
  }, [pathname])
  return null
}

// Phones and tablets tint Safari's status bar and bottom toolbar with the color of whatever
// fixed element touches the screen's top / bottom edge. The color washes on Films and
// Services (and their fixed header bar) change that color, so two thin fixed cream strips
// sit on the very edges, above everything, to keep the browser's bars on the site's cream
// (#fff6e7) at all times. They must NOT be pointer-events:none: Safari seems to pick the
// tint by hit-testing the edge, and ignores elements that let clicks through.
// Previous version: backups/App.before-browser-bar-strips.jsx
function BrowserBarStrips() {
  return (
    <>
      <div aria-hidden="true" className="fixed inset-x-0 top-0 z-[200] h-[6px] bg-[#fff6e7] lg:hidden" />
      <div aria-hidden="true" className="fixed inset-x-0 bottom-0 z-[200] h-[6px] bg-[#fff6e7] lg:hidden" />
    </>
  )
}

function App() {
  return (
    <>
      <ScrollToTop />
      <PageMeta />
      <BrowserBarStrips />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/films" element={<Films />} />
        <Route path="/services" element={<Services />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
      </Routes>
    </>
  )
}

export default App
