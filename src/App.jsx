import { useLayoutEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import Home from './pages/Home'
import Films from './pages/Films'
import Services from './pages/Services'
import About from './pages/About'
import Contact from './pages/Contact'

// React Router keeps the previous page's scroll position on navigation, so a
// new page would open halfway down. Jump to the top on every route change.
function ScrollToTop() {
  const { pathname } = useLocation()
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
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
