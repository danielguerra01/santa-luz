import { useRef, useState } from 'react'
import inputDefault from '../assets/newsletter-input.svg'
// 2026-12-07: at rest the outline is thinner (thick stretches halved); hovering brings back inputDefault.
import inputThin from '../assets/newsletter-input-thin.svg'
import inputMid from '../assets/newsletter-input-mid.svg' // hover: halfway to the full-weight outline (shown when clicked)
import inputHover from '../assets/newsletter-input-hover.svg'
import inputSelected from '../assets/newsletter-input-selected.svg'
import arrowDefault from '../assets/newsletter-arrow-default.svg'
import arrowHover from '../assets/newsletter-arrow-hover.svg'
import arrowOrange from '../assets/newsletter-arrow-orange.svg'

import footerContent from '../content/footer.json'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/

export default function NewsletterSignup() {
  const [value, setValue] = useState('')
  const [arrowHovered, setArrowHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [hovered, setHovered] = useState(false)
  // null | 'blank' | 'format'
  const [invalid, setInvalid] = useState(null)
  const [joined, setJoined] = useState(false)
  const [sending, setSending] = useState(false)
  // A message from the server (or the generic one) when the signup could not be saved.
  const [serverError, setServerError] = useState('')
  // The real input scrolls its own (invisible) text as it overflows; mirror
  // that offset onto the visible copy so long emails run inside the bar.
  const inputRef = useRef(null)
  const [scrollLeft, setScrollLeft] = useState(0)
  const syncScroll = () => setScrollLeft(inputRef.current ? inputRef.current.scrollLeft : 0)

  const inputBg = joined
    ? inputDefault
    : invalid === 'blank'
      ? inputHover
      : invalid === 'format'
        ? inputSelected
        : inputThin
  // Hover and click: a medium-weight, then the full-weight outline fade in over the thin
  // one (a short ease-in, 0.1s); when the mouse leaves or the field loses focus they go
  // away at once. The outline stays brown when clicked (only the arrow turns orange).
  const hoverArt = hovered && inputBg === inputThin
  const focusArt = focused && inputBg === inputThin


  const errorMessage =
    invalid === 'blank'
      ? footerContent.newsletter.errors.required
      : invalid === 'format'
        ? footerContent.newsletter.errors.invalidEmail
        : serverError || null

  function handleChange(e) {
    setValue(e.target.value)
    requestAnimationFrame(syncScroll)
    if (invalid) setInvalid(null)
    if (serverError) setServerError('')
    if (joined) setJoined(false)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (sending) return
    const trimmed = value.trim()
    if (!trimmed) {
      setInvalid('blank')
      return
    }
    if (!EMAIL_PATTERN.test(trimmed)) {
      setInvalid('format')
      return
    }
    setInvalid(null)
    setServerError('')
    setSending(true)
    try {
      // The hidden "website" field is a honeypot: real visitors never fill it in.
      const res = await fetch('/api/newsletter.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmed, website: e.currentTarget.elements.website?.value || '' }),
      })
      const result = await res.json().catch(() => ({}))
      if (!res.ok || !result.success) {
        throw new Error(result.error || footerContent.newsletter.errors.generic)
      }
      setJoined(true)
      setValue('')
      setScrollLeft(0)
    } catch (err) {
      setServerError(err instanceof Error && err.message ? err.message : footerContent.newsletter.errors.generic)
    } finally {
      setSending(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative -translate-y-[20%] h-[63px] w-full max-w-[510px] shrink-0 [container-type:inline-size] max-[465px]:h-auto max-[465px]:aspect-[402/63]"
    >
      {errorMessage && (
        <p className="absolute inset-x-0 bottom-full mb-[10px] max-[430px]:top-full max-[430px]:bottom-auto max-[430px]:mt-[8px] max-[430px]:mb-0 flex items-center rounded-[15px] bg-[#9b0000] px-5 py-[10px] max-[430px]:py-[4px] font-space-grotesk text-[15px] tracking-[3.75px] whitespace-nowrap text-[#fff6e7]">
          ⓘ {errorMessage}
        </p>
      )}
      {joined && (
        <p role="status" className="absolute inset-x-0 bottom-full mb-[10px] max-[430px]:top-full max-[430px]:bottom-auto max-[430px]:mt-[8px] max-[430px]:mb-0 flex items-center rounded-[15px] bg-[#4b2323] px-5 py-[10px] max-[430px]:py-[4px] font-space-grotesk text-[15px] tracking-[3.75px] whitespace-nowrap text-[#fff6e7]">
          {footerContent.newsletter.success}
        </p>
      )}
      <img src={inputBg} alt="" className="absolute inset-0 size-full" />
      <img
        src={inputMid}
        alt=""
        aria-hidden="true"
        className={`absolute inset-0 size-full ${hoverArt ? 'opacity-100 transition-opacity duration-100 ease-in' : 'opacity-0'}`}
      />
      <img
        src={inputHover}
        alt=""
        aria-hidden="true"
        className={`absolute inset-0 size-full ${focusArt ? 'opacity-100 transition-opacity duration-100 ease-in' : 'opacity-0'}`}
      />
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute h-0 w-0 opacity-0"
        style={{ left: -9999 }}
      />
      <label htmlFor="newsletter-email" className="sr-only">
        Email address
      </label>
      {!value && (
        <p
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center px-[21.5px] pr-14 max-[465px]:px-[4.53cqw] max-[465px]:pr-[14cqw] lg:px-6 font-space-grotesk text-[17px] max-[465px]:text-[min(17px,4.645cqw)] font-medium whitespace-nowrap text-[#4b2323]"
        >
          <span className="lg:hidden">{footerContent.newsletter.placeholderShort}</span>
          <span className="hidden lg:inline">{footerContent.newsletter.placeholderLong}</span>
        </p>
      )}
      {/* Real input drives focus, typing, autofill and form submission, but its own
          text is painted invisible — browsers render autofilled text with their own
          UI styling that CSS can't override, so we mirror the value into the div
          below instead, which we fully control. See Contact.jsx's FormField. */}
      <input
        id="newsletter-email"
        ref={inputRef}
        onScroll={syncScroll}
        onKeyUp={syncScroll}
        onSelect={syncScroll}
        type="email"
        value={value}
        onChange={handleChange}
        onInput={handleChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className="absolute inset-0 size-full bg-transparent px-[21.5px] pr-14 max-[465px]:px-[4.53cqw] max-[465px]:pr-[14cqw] lg:px-6 font-space-grotesk text-[17px] max-[465px]:text-[min(17px,4.645cqw)] font-medium text-transparent caret-[#4b2323] outline-none"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center overflow-hidden px-[21.5px] pr-14 max-[465px]:px-[4.53cqw] max-[465px]:pr-[14cqw] lg:px-6 font-space-grotesk text-[17px] max-[465px]:text-[min(17px,4.645cqw)] font-medium whitespace-nowrap text-[#4b2323]"
      >
        <span className="block w-full overflow-hidden">
          <span className="block w-max" style={{ transform: `translateX(${-scrollLeft}px)` }}>
            {value}
          </span>
        </span>
      </div>
      <button
        type="submit"
        aria-label="Subscribe"
        onMouseEnter={() => setArrowHovered(true)}
        onMouseLeave={() => setArrowHovered(false)}
        onMouseDown={(e) => e.preventDefault()}
        className="absolute top-1/2 right-[19.5px] h-[15.7px] max-[465px]:right-[4.85cqw] max-[465px]:h-[4.3cqw] max-[465px]:w-[5.55cqw] lg:right-[22px] w-[25px] -translate-y-1/2 cursor-pointer"
      >
        <img src={arrowHovered ? (focused ? arrowOrange : arrowHover) : arrowDefault} alt="" className="size-full" />
      </button>
    </form>
  )
}
