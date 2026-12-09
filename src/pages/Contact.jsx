import { useState } from 'react'
import Header from '../components/Header'
import Footer from '../components/Footer'
import sendButtonDefault from '../assets/Contact/send-button-v2.svg'
import emailDefault from '../assets/Contact/Desktop/States/email-default-v2.svg'
import emailHover from '../assets/Contact/Desktop/States/email-hover-v2.svg'
import emailSelected from '../assets/Contact/Desktop/States/email-selected-v2.svg'
import messageDefault from '../assets/Contact/Desktop/States/message-default-v2.svg'
// 2026-12-07: at rest the outlines are thinner (thick stretches halved); hovering brings back the *Default art.
import emailThin from '../assets/Contact/Desktop/States/email-default-thin.svg'
import messageThin from '../assets/Contact/Desktop/States/message-default-thin.svg'
// Hover: halfway between the thin outline and the full-weight one (shown when clicked).
import emailMid from '../assets/Contact/Desktop/States/email-default-mid.svg'
import messageMid from '../assets/Contact/Desktop/States/message-default-mid.svg'
import messageHover from '../assets/Contact/Desktop/States/message-hover-v2.svg'
import messageSelected from '../assets/Contact/Desktop/States/message-selected-v2.svg'
import contactContent from '../content/contact.json'

const AUTOCOMPLETE = { name: 'name', email: 'email', organization: 'organization', message: 'off' }
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/

const FIELD_ASSETS = {
  // Name is now as long as Email (550x63), so it borrows Email's pill art, like
  // Organization does. The old 345x63 name-*-v2.svg art is no longer imported;
  // backups/Contact.before-name-width.jsx has the previous version.
  name: { thin: emailThin, mid: emailMid, default: emailDefault, hover: emailHover, selected: emailSelected },
  email: { thin: emailThin, mid: emailMid, default: emailDefault, hover: emailHover, selected: emailSelected },
  // Figma's "Organization / Company" field (node 1283:11824) reuses the
  // exact same pill border art as Email — same 550×63 shape, no dedicated
  // asset of its own.
  organization: { thin: emailThin, mid: emailMid, default: emailDefault, hover: emailHover, selected: emailSelected },
  message: { thin: messageThin, mid: messageMid, default: messageDefault, hover: messageHover, selected: messageSelected },
}

// Figma's full "Field V2" component set (node 1026:1251): Default/Hover/Selected
// for all three fields, plus Email-only validation states — Blank hover, Blank
// selected, Invalid — each reusing one of those three borders rather than
// having their own art:
//   blank + unfocused -> Default border   blank + focused -> Selected border
//   malformed (any focus state) -> Selected border, always
// Selected draws a blinking "cursor" tick at the field's start — shown only
// while the field is empty (once real text exists, the input's own genuine
// blinking caret takes over and tracks the actual typing position; the
// tick would otherwise sit frozen at the start, visibly wrong).
function FormField({ fieldKey, type = 'text', width, tabletWidth = width, height, placeholder, textarea, className = '', invalid, onTyped }) {
  const Tag = textarea ? 'textarea' : 'input'
  const [value, setValue] = useState('')
  const [focused, setFocused] = useState(false)
  const [hovered, setHovered] = useState(false)

  const assets = FIELD_ASSETS[fieldKey]
  // Same effects as the footer newsletter bar: brown outline, thinner at rest and
  // full weight on hover or when clicked, never filled (the orange "selected" art
  // is only for a malformed email).
  const usingSelectedArt = invalid === 'format' || focused
  const fieldSvg = invalid === 'format' ? assets.selected : assets.thin
  // Hover and click: a medium-weight, then the full-weight outline fade in over the thin
  // one (a short ease-in, 0.1s); when the mouse leaves or the field loses focus they go
  // away at once.
  const hoverArt = hovered && fieldSvg === assets.thin
  const focusArt = focused && fieldSvg === assets.thin

  const errorMessage =
    invalid === 'blank' ? contactContent.errors.required : invalid === 'format' ? contactContent.errors.invalidEmail : null

  // Name/Email are single-line pills — their placeholder/typed text is
  // vertically centered (matches Figma's symmetric top/bottom inset on
  // Email, and the newsletter field's own centering). Message is a
  // multi-line textarea, so its text stays top-anchored, growing downward
  // as the user types.
  // Below `lg` (Figma "Contact / Desktop / V5" at 800px, node 1596:8452) the
  // Name field keeps its 30px inset while Email/Organization/Message use 24.5px.
  // Below `lg` the whole form scales in proportion once the column is narrower
  // than the 450px design width (container query units of the form): field
  // width and height, text size and insets all follow the same factor, the
  // way the footer newsletter field does.
  // Name is now as long as Email, so it shares Email's insets.
  const padPx = 24.5
  const padL = 'pl-[24.5px] max-lg:pl-[var(--pl)] lg:pl-[30px]'
  const positionClass = textarea
    ? `pt-[16px] max-lg:pt-[var(--pt)] ${padL} pr-5 pb-4`
    : `flex items-center ${padL} pr-5`

  return (
    <div
      className={`relative w-[min(100%,var(--wt))] shrink-0 max-lg:aspect-[var(--ar)] lg:h-[var(--h)] lg:w-[min(100%,var(--w))] [--fs:min(18px,4cqw)] [--fs2:min(16px,3.556cqw)] max-[430px]:[--fs:16px] max-[430px]:[--fs2:14.2px] transition-[margin] duration-200 ${errorMessage ? 'max-[430px]:mb-[7.4px]' : ''} ${errorMessage && fieldKey !== 'name' ? 'min-[431px]:mt-[40px]! lg:mt-[50px]!' : ''} ${textarea ? 'max-[430px]:aspect-auto max-[430px]:h-[107.58px]' : 'max-[430px]:aspect-auto max-[430px]:h-[49.61px]'} ${className}`}
      style={{
        '--w': `${width}px`,
        '--wt': `min(${((tabletWidth / 450) * 100).toFixed(3)}cqw, ${tabletWidth}px)`,
        '--h': `${height}px`,
        '--ar': `${tabletWidth}/${height}`,
        '--pl': `min(${padPx}px, ${((padPx / 450) * 100).toFixed(3)}cqw)`,
        '--pt': 'min(16px, 3.556cqw)',
      }}
    >
      {errorMessage && (
        <p className="absolute inset-x-0 top-full mt-[4px] min-[431px]:top-auto min-[431px]:bottom-full min-[431px]:mt-0 min-[431px]:mb-[6px] lg:mb-[7px] flex items-center rounded-[15px] bg-[#9b0000] max-[430px]:w-2/3 px-5 max-[430px]:px-3 py-[3.6px] lg:py-[7.2px] font-space-grotesk text-[13.5px] tracking-[3.375px] max-[430px]:tracking-[1.4px] whitespace-nowrap text-[#fff6e7]">
          ⓘ {errorMessage}
        </p>
      )}
      <img src={fieldSvg} alt="" className="absolute inset-0 size-full" />
      <img
        src={assets.mid}
        alt=""
        aria-hidden="true"
        className={`absolute inset-0 size-full ${hoverArt ? 'opacity-100 transition-opacity duration-100 ease-in' : 'opacity-0'}`}
      />
      <img
        src={assets.hover}
        alt=""
        aria-hidden="true"
        className={`absolute inset-0 size-full ${focusArt ? 'opacity-100 transition-opacity duration-100 ease-in' : 'opacity-0'}`}
      />
      {usingSelectedArt && !value && (
        <div className={`animate-caret-blink absolute top-[17px] h-[30px] w-px bg-[#4b2323] left-[24.5px] lg:left-[30px] ${textarea ? '' : 'max-[430px]:top-[14.8px] max-[430px]:h-[20px]'}`} />
      )}
      {!value && (
        <p
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 font-space-grotesk text-[18px] max-lg:text-[length:var(--fs)] font-[450] whitespace-nowrap text-[#4b2323] ${positionClass}`}
        >
          {placeholder}
        </p>
      )}
      {/* Real input drives focus, typing, autofill and form submission, but its own
          text is painted invisible — browsers render autofilled text with their own
          UI styling that CSS can't override, so we mirror the value into the div
          below instead, which we fully control. */}
      <Tag
        id={fieldKey}
        name={fieldKey}
        type={textarea ? undefined : type}
        required={fieldKey === 'email' || fieldKey === 'name'}
        rows={textarea ? 3 : undefined}
        autoComplete={AUTOCOMPLETE[fieldKey]}
        value={value}
        onChange={(e) => {
          setValue(e.target.value)
          onTyped?.()
        }}
        onInput={(e) => setValue(e.target.value)}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className={`absolute inset-0 size-full resize-none bg-transparent font-space-grotesk text-[18px] max-lg:text-[length:var(--fs)] font-[450] text-transparent caret-[#4b2323] outline-none ${textarea ? positionClass : `${padL} pr-5`}`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden font-space-grotesk text-[18px] max-lg:text-[length:var(--fs)] font-[450] whitespace-pre-wrap text-[#4b2323] ${positionClass}`}
      >
        {value}
      </div>
    </div>
  )
}

export default function Contact() {
  const [status, setStatus] = useState('idle') // idle | submitting | success | error
  const [errorMessage, setErrorMessage] = useState('')
  const [formKey, setFormKey] = useState(0)
  const [sendHovered, setSendHovered] = useState(false)
  const [emailInvalid, setEmailInvalid] = useState(null) // null | 'blank' | 'format'
  const [nameInvalid, setNameInvalid] = useState(null) // null | 'blank'

  async function handleSubmit(e) {
    e.preventDefault()
    const data = new FormData(e.target)
    const name = (data.get('name') || '').trim()
    const email = (data.get('email') || '').trim()

    // Check both required fields first so each one shows its own message at
    // the same time, instead of making the visitor fix them one by one.
    const nextName = name ? null : 'blank'
    const nextEmail = !email ? 'blank' : EMAIL_PATTERN.test(email) ? null : 'format'
    setNameInvalid(nextName)
    setEmailInvalid(nextEmail)
    if (nextName || nextEmail) return

    const payload = {
      name,
      email,
      organization: data.get('organization'),
      message: data.get('message'),
      website: data.get('website'), // honeypot — real visitors never fill this
    }

    setStatus('submitting')
    setErrorMessage('')

    try {
      const res = await fetch('/api/contact.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const result = await res.json().catch(() => ({}))
      if (!res.ok || !result.success) {
        throw new Error(result.error || contactContent.errors.generic)
      }
      setStatus('success')
      setFormKey((k) => k + 1) // remount fields so their internal state clears
    } catch (err) {
      setStatus('error')
      setErrorMessage(
        err instanceof Error && err.message ? err.message : contactContent.errors.generic
      )
    }
  }

  return (
    <div className="relative w-full bg-[#fff6e7]">
      <Header activePage="contact" barColor="#fff6e7" />

      <section className="w-full px-[32px] pt-[199.3px] max-[428px]:pt-0 max-[430px]:px-[24px] lg:max-[1318px]:px-[8.33%] min-[1319px]:px-[clamp(75px,calc(110px_-_0.2893_*_(100vw_-_1319px)),110px)] lg:pt-[213.54px]">
        <div className="mx-auto flex w-full max-w-[1200px] min-[1319px]:max-w-[1290px] flex-col justify-between gap-[60px] lg:gap-16 min-[1408px]:flex-row min-[1408px]:items-start min-[1408px]:gap-[60px]">
          <div className="flex w-full max-w-[550px] flex-col lg:-ml-[10px] min-[1319px]:ml-0!">
            {status === 'success' ? (
              // Figma's "Success message" variant (node 1132:1199): the whole
              // email-link + form block is replaced by this two-line message,
              // in the exact spot and style the original heading occupied —
              // not a small note appended below the button.
              <h1 className="font-gambarino text-[30px] leading-[1.4] lg:leading-[1.15] text-[#4b2323] max-[428px]:mt-[calc(180.22px_-_0.3457em)] max-[428px]:mb-[calc(20.8px_-_0.3143em)] max-[430px]:text-[min(30px,calc((100vw_-_48px)_/_13.1))] min-[430px]:max-[470px]:text-[min(30px,calc((100vw_-_64px)_/_13.1))] max-[470px]:tracking-[-0.0075em] text-balance lg:text-[38px]">
                {contactContent.success[0]}
                <br />
                {contactContent.success[1]}
              </h1>
            ) : (
              <>
                <h1 className="font-gambarino text-[30px] leading-[1.4] lg:leading-[1.15] text-[#4b2323] max-[428px]:mt-[calc(180.22px_-_0.3457em)] max-[428px]:mb-[calc(20.8px_-_0.3143em)] max-[430px]:text-[min(30px,calc((100vw_-_48px)_/_13.1))] min-[430px]:max-[470px]:text-[min(30px,calc((100vw_-_64px)_/_13.1))] max-[470px]:tracking-[-0.0075em] max-[470px]:whitespace-nowrap lg:text-[38px]">
                  {contactContent.headline[0]}
                  <br />
                  {contactContent.headline[1]}
                </h1>
                <a
                  href={`mailto:${contactContent.email}`}
                  className="block w-fit mt-[11.4px] max-[428px]:mt-0 lg:mt-[7.8px] font-space-grotesk text-[18px] lg:text-xl leading-[1.6] font-[450] text-[#4b2323] transition-colors hover:text-[#4b2323]/80"
                >
                  {contactContent.email}
                </a>

                <form
                  key={formKey}
                  onSubmit={handleSubmit}
                  noValidate
                  className="mt-[51px] flex w-full flex-col items-start [container-type:inline-size] lg:mt-[40px]"
                >
                  {/* Honeypot: hidden from real visitors, bots tend to fill every field they find. */}
                  <input
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    className="absolute h-0 w-0 opacity-0"
                    style={{ left: -9999 }}
                  />

                  <FormField
                    fieldKey="name"
                    width={550}
                    tabletWidth={450}
                    height={63}
                    invalid={nameInvalid}
                    onTyped={() => nameInvalid && setNameInvalid(null)}
                    placeholder={
                      <>
                        <span className="mr-1 text-[18px] max-lg:text-[length:var(--fs)]">{contactContent.fields.name}</span>
                        <span className="text-[16px] max-lg:text-[length:var(--fs2)]">{contactContent.fields.requiredLabel}</span>
                      </>
                    }
                  />
                  <FormField
                    fieldKey="email"
                    type="email"
                    width={550}
                    tabletWidth={450}
                    height={63}
                    invalid={emailInvalid}
                    onTyped={() => emailInvalid && setEmailInvalid(null)}
                    placeholder={
                      <>
                        <span className="mr-1 text-[18px] max-lg:text-[length:var(--fs)]">{contactContent.fields.email}</span>
                        <span className="text-[16px] max-lg:text-[length:var(--fs2)]">{contactContent.fields.requiredLabel}</span>
                      </>
                    }
                    className="mt-[32px] max-[430px]:mt-[29.6px] lg:mt-[40px]"
                  />
                  <FormField
                    fieldKey="organization"
                    width={550}
                    tabletWidth={450}
                    height={63}
                    placeholder={
                      <span className="text-[18px] max-lg:text-[length:var(--fs)]">{contactContent.fields.organization}</span>
                    }
                    className="mt-[32px] max-[430px]:mt-[29.6px] lg:mt-[40px]"
                  />
                  <FormField
                    fieldKey="message"
                    width={550}
                    tabletWidth={450}
                    height={113}
                    placeholder={contactContent.fields.message}
                    textarea
                    className="mt-[32px] max-[430px]:mt-[29.6px] lg:mt-[40px]"
                  />

                  <div className="mt-[38px] max-[430px]:mt-[30.78px] lg:mt-[40px] ml-[19px] max-[430px]:ml-0 flex flex-col gap-4 lg:ml-0">
                    <button
                      type="submit"
                      disabled={status === 'submitting'}
                      onMouseEnter={() => setSendHovered(true)}
                      onMouseLeave={() => setSendHovered(false)}
                      className="relative flex h-[66px] w-[130px] lg:h-[56.8px] lg:w-[144px] max-[430px]:h-[52px] max-[430px]:w-[132px] shrink-0 cursor-pointer items-center justify-center disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {/* Hover: the same orange blob, a little lighter (slightly transparent). */}
                      <img
                        src={sendButtonDefault}
                        alt=""
                        className={`absolute inset-0 size-full transition-opacity duration-200 ease-in-out ${
                          sendHovered ? 'opacity-85' : 'opacity-100'
                        }`}
                      />
                      <span
                        className={`relative font-space-grotesk text-lg lg:text-[14.4px] max-[430px]:text-[14.4px] font-medium text-[#fff6e7]`}
                      >
                        {status === 'submitting' ? '...' : contactContent.sendButton}
                      </span>
                    </button>
                    {status === 'error' && (
                      <p className="font-space-grotesk text-base font-medium text-[#f75737]">
                        {errorMessage}
                      </p>
                    )}
                  </div>
                </form>
              </>
            )}
          </div>

          <img
            src={contactContent.photo}
            alt={contactContent.photoAlt}
            className="aspect-[736/360] max-[465px]:aspect-[2.035] w-full shrink-0 object-cover rounded-[7px] lg:aspect-[563/629.8] lg:max-[1407px]:max-w-[563px] min-[1408px]:max-w-[clamp(563px,calc(563px_+_0.7438_*_(100vw_-_1319px)),653px)] lg:rounded-[10.198px]"
          />
        </div>
      </section>

      <div className="h-[61.9px] max-[430px]:h-[41.75px] lg:h-[200px]" />

      <Footer />
    </div>
  )
}
