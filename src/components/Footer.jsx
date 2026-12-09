import footerIsologo from '../assets/footer-isologo.svg'
import instagramUnderline from '../assets/footer-instagram-icon-cropped.svg'
import emailUnderline from '../assets/footer-email-underline-cropped.svg'
import footerIconInstagram from '../assets/footer-icon-instagram.svg'
import footerIconMail from '../assets/footer-icon-mail.svg'
import NewsletterSignup from './NewsletterSignup'
import footerContent from '../content/footer.json'

// Three footer layouts:
//   <1024px        Figma "Footer / Tablet" (node 1594:6916 + isologo/tagline below it):
//                  newsletter row first (icons + copyright left, heading + form right),
//                  then isologo and tagline; 32px side margins
//   1024-1200px    Figma "Footer 1200" (node 1590:7102): smaller isologo/copyright,
//                  16px side margins, Instagram + email as 40px icons
//   1201px and up  the original desktop footer (text links)
export default function Footer() {
  return (
    <footer className="relative flex w-full flex-col bg-[#fff6e7] px-[32px] max-[430px]:px-[24px] pt-[94.2px] pb-[41px] max-[675px]:pt-[70.95px] max-[465px]:pt-0 max-[675px]:pb-[32.82px] max-[430px]:pb-[13.19px] lg:block lg:px-4 lg:pt-0 lg:pb-[15.3px]">
      <div className="order-2 mt-[191.6px] max-[769px]:mt-[171.8px] max-[675px]:order-4 max-[675px]:mt-[104px] max-[430px]:mt-[67.624px] flex justify-center lg:mt-0">
        <img
          src={footerIsologo}
          alt="Santa Luz"
          className="h-[71px] w-[67px] lg:max-[1201px]:h-[82px] lg:max-[1201px]:w-[77px] min-[1201px]:h-[85px] min-[1201px]:w-[80px]"
        />
      </div>

      <h2 className="mx-auto order-3 max-[675px]:order-5 mt-[16.2px] max-[465px]:mt-[calc(28px_-_0.3457em)] max-[465px]:mb-[calc(64.5px_-_0.3143em)] max-[430px]:mt-[calc(23.8px_-_0.3457em)] max-[430px]:mb-[calc(80.11px_-_0.3143em)] max-[465px]:text-[min(29.75px,calc((100vw_-_64px)_/_10.567))] max-[430px]:text-[min(23.8px,calc((100vw_-_64px)_/_13.209))] max-w-[684px] text-center font-gambarino text-[29.75px] leading-[1.4] text-[#4b2323] lg:max-[1201px]:mt-[22.04px] lg:text-[34px] min-[1201px]:mt-[31.54px]">
        {footerContent.tagline[0]} <br className="hidden max-[675px]:inline" />{footerContent.tagline[1]}
      </h2>

      {/* Each piece is positioned independently (not flex-distributed) so the
          newsletter form lands on the true horizontal center regardless of
          how wide the copyright/social blocks are. */}
      <div className="relative order-1 flex w-full items-start justify-between max-[675px]:contents min-[1201px]:mt-[69.7px] min-[1201px]:h-[70px] lg:max-[1201px]:mt-[67.4px] lg:max-[1201px]:h-[73px]">
        <div className="mt-[9.4px] flex w-[147px] shrink-0 flex-col-reverse gap-[19.2px] max-[675px]:contents lg:contents">
        <div className="font-space-grotesk text-base leading-[1.4] whitespace-nowrap max-[675px]:order-6 max-[675px]:mt-[53.5px] max-[465px]:mt-0 max-[675px]:self-center max-[675px]:text-center max-[675px]:text-[15px] max-[430px]:text-[11.97px] text-[#4b2323] min-[1201px]:absolute min-[1201px]:bottom-0 min-[1201px]:left-0 lg:max-[1201px]:absolute lg:max-[1201px]:top-[9.7px] lg:max-[1201px]:left-0 lg:max-[1201px]:w-[142px] lg:max-[1201px]:text-[13.54px] min-[1201px]:text-[14.44px]">
          {footerContent.copyright.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>

        <div className="flex gap-[15px] max-[675px]:order-3 max-[675px]:mt-[44.1px] max-[430px]:mt-[37.485px] max-[675px]:gap-[20px] max-[430px]:gap-[22px] max-[389px]:gap-[clamp(16.5px,calc(16.5px_+_(100vw_-_320px)_*_0.0786),22px)] max-[675px]:self-start min-[1201px]:hidden lg:max-[1201px]:absolute lg:max-[1201px]:top-[28px] lg:max-[1201px]:right-0">
          <a
            href={footerContent.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
            className="relative block size-[29.75px] overflow-clip max-[675px]:size-[42.5px] max-[430px]:size-[40.375px] max-[389px]:size-[clamp(28.2625px,calc(28.2625px_+_(100vw_-_320px)_*_0.17306),40.375px)] lg:size-[34px]"
          >
            <div className="absolute inset-[14.08%_12.99%_14%_13%]">
              <div className="absolute inset-[-4%_-3.89%_-4%_-3.88%]">
                <img src={footerIconInstagram} alt="" className="block size-full max-w-none" />
              </div>
            </div>
          </a>
          <a
            href={`mailto:${footerContent.email}`}
            aria-label="Email"
            className="relative block size-[29.75px] overflow-clip max-[675px]:size-[42.5px] max-[430px]:size-[40.375px] max-[389px]:size-[clamp(28.2625px,calc(28.2625px_+_(100vw_-_320px)_*_0.17306),40.375px)] lg:size-[34px]"
          >
            <div className="absolute inset-[22.01%_16.97%_22.66%_16.67%]">
              <div className="absolute inset-[-5.2%_-4.33%_-5.19%_-4.33%]">
                <img src={footerIconMail} alt="" className="block size-full max-w-none" />
              </div>
            </div>
          </a>
        </div>
        </div>

        <div className="relative flex-1 self-stretch max-[675px]:order-2 max-[675px]:mt-[39.06px] max-[465px]:mt-[calc(44.5px_+_clamp(0px,calc((390px_-_100vw)_*_0.0143),1px))] max-[430px]:mt-[calc(37.17px_+_clamp(0px,calc((390px_-_100vw)_*_0.0122),0.85px))] max-[675px]:h-px max-[675px]:w-[501px] max-[675px]:max-w-full max-[675px]:flex-none max-[675px]:self-start max-[675px]:bg-[#4b2323] lg:hidden">
          <span className="max-[675px]:hidden absolute top-[-10.6px] left-1/2 h-[153px] w-px bg-[#4b2323] max-[769px]:top-[-14.6px] max-[769px]:h-[180px]" />
        </div>

        <div className="flex w-[min(440px,max(395px,calc(100%_-_264px)))] max-[675px]:order-1 max-[675px]:w-[402px] max-[465px]:w-full shrink-0 flex-col items-center lg:w-full lg:max-w-[510px] lg:block min-[1201px]:absolute min-[1201px]:bottom-[5px] min-[1201px]:left-1/2 min-[1201px]:-translate-x-1/2 lg:max-[1201px]:absolute lg:max-[1201px]:top-0 lg:max-[1201px]:left-1/2 lg:max-[1201px]:-translate-x-1/2">
          <h3 className="mb-[20.6px] font-gambarino text-[25.5px] leading-[1.4] whitespace-nowrap text-[#4b2323] max-[769px]:mt-[-8px] max-[769px]:mb-[23.6px] max-[769px]:self-center max-[769px]:text-center max-[769px]:leading-[1.2] max-[675px]:mt-0 max-[675px]:mb-[20.6px] max-[675px]:leading-[1.4] max-[465px]:mt-[calc(clamp(64.5px,calc(64.5px_+_(100vw_-_320px)_*_0.12855),73.5px)_-_0.3457em)] max-[465px]:mb-[calc(30px_+_clamp(0px,calc((390px_-_100vw)_*_0.01),0.7px)_-_0.3143em)] max-[430px]:mb-[calc(27px_+_clamp(0px,calc((390px_-_100vw)_*_0.009),0.63px)_-_0.3143em)] max-[465px]:text-[clamp(19.55px,calc((100vw_-_64px)_/_13.871),25.5px)] max-[334px]:whitespace-normal lg:hidden">
            {footerContent.newsletter.heading[0]} <br className="hidden max-[769px]:inline max-[675px]:hidden" />{footerContent.newsletter.heading[1]}
          </h3>
          <NewsletterSignup />
        </div>

        <div className="hidden flex-col items-center gap-[15px] font-space-grotesk text-[18px] text-[#4b2323] min-[1201px]:absolute min-[1201px]:right-0 min-[1201px]:bottom-0 min-[1201px]:flex min-[1201px]:items-end">
          <a
            href={footerContent.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group mb-[-3px] flex flex-col items-center min-[1201px]:items-end"
          >
            <span className="-mb-[2px]">{footerContent.instagramLabel}</span>
            <img src={instagramUnderline} alt="" className="mt-1 h-[3px] w-[89px] origin-top transition-transform duration-100 ease-in group-hover:scale-y-[1.3333]" />
          </a>
          <a href={`mailto:${footerContent.email}`} className="group flex flex-col items-center min-[1201px]:items-end">
            <span className="-mb-[2px]">{footerContent.email}</span>
            <img src={emailUnderline} alt="" className="mt-[6px] h-[3px] w-[222px] origin-top transition-transform duration-100 ease-in group-hover:scale-y-[1.3333]" />
          </a>
        </div>
      </div>
    </footer>
  )
}
