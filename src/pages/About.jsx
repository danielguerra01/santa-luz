import Header from '../components/Header'
import Footer from '../components/Footer'
import iconBaile from '../assets/icon-santa-luz-40.svg'
import btsImage2 from '../assets/About/bee-project-bts-2.jpg'

const PARAGRAPHS = [
  "SANTA LUZ is a creative studio shaping stories from the ground up. We primarily create documentaries and commissioned films for brands and institutions, seeking to bring their story to light.",
  'We run end-to-end productions, from concept to delivery, either independently or working closely with in-house branding teams.',
  "Our team includes a director, a cinematographer, and an editor who make up an experienced team that is small by design. Based in Washington, DC and Los Angeles, we enjoy working with brands everywhere while still being a part of our local community. We shape every project from start to finish, because at SANTA LUZ, we're devoted to the story.",
]

export default function About() {
  return (
    <div className="relative w-full bg-[#fff6e7]">
      <Header activePage="about" barColor="#fff6e7" />

      {/* From 1319px down to the 1024px nav breakpoint the row stays side by
          side, following Figma's "About - Desktop - V4" frames at 1200 and
          1024: side margins 110 -> 91 -> 76px, paragraph 599 -> 543 -> 441px,
          gap 90 -> 63 (at 1200) -> 71px, image fixed at 410x434 down to 1200
          then shrinking to 350x370, content 5px higher from 1200 down;
          paragraph 20px down to 1200, 19px below it (1024 frame); BTS image
          sits 111.8px (1200) / 121.2px (1024) below the first section. Above
          1319px nothing changes. Below 1024px (Figma "About - Desktop - V4 -
          1023", node 1594:7215) the cinematographer image is dropped and the
          paragraph runs the full content width (32px margins; Figma frames at
          1023/800/768/750/730, nodes 1707:2323, 1707:2489, 1718:2578, 1718:2744,
          1718:2910): 19px, 18px from 768px down; BTS image keeps a 959:469 ratio. */}
      <section className="w-full px-[32px] max-[430px]:px-[24px] pt-[204.2px] max-[769px]:pt-[204.5px] max-[430px]:pt-[174.94px] lg:max-[1318px]:px-[min(8.33%,max(calc(8.54vw_-_11.5px),calc(15.9vw_-_99.8px)))] min-[1319px]:px-[clamp(75px,calc(110px_-_0.2893_*_(100vw_-_1319px)),110px)] lg:pt-[217.22px]">
        <div className="mx-auto flex w-full max-w-[1200px] min-[1319px]:max-w-[1290px] flex-col items-start justify-between gap-12 lg:flex-row lg:gap-[clamp(63px,max(calc(117.55px_-_4.545vw),calc(22.69vw_-_209.3px)),90px)]">
          <div className="-mt-[1.72px] flex w-full flex-col lg:-ml-[8.95px] lg:max-w-[599px] gap-[26px] font-space-grotesk text-lg max-[430px]:text-[16.15px] leading-[1.4] lg:leading-[1.3] font-[450] max-[430px]:font-[450] text-[#4b2323] lg:ml-[max(-8.95px,min(calc(15.64px_-_1.136vw),calc(112.4px_-_9.2vw)))] min-[1319px]:ml-0!">
            {PARAGRAPHS.map((paragraph) => (
              <p key={paragraph.slice(0, 20)}>{paragraph}</p>
            ))}
          </div>
          <div className="max-lg:hidden flex flex-1 items-center justify-center self-stretch lg:-ml-[clamp(63px,max(calc(117.55px_-_4.545vw),calc(22.69vw_-_209.3px)),90px)]">
            <img src={iconBaile} alt="" className="size-[120px] shrink-0 lg:size-[156.8px] lg:-translate-y-[31.36px]" />
          </div>
        </div>
      </section>

      <section className="mt-[60px] w-full px-[32px] max-[430px]:px-[24px] lg:max-[1318px]:px-[min(8.33%,max(calc(8.54vw_-_11.5px),calc(15.9vw_-_99.8px)))] min-[1319px]:px-[clamp(75px,calc(110px_-_0.2893_*_(100vw_-_1319px)),110px)]">
        <div className="mx-auto w-full max-w-[1200px] min-[1319px]:max-w-[1290px]">
          <img
            src={btsImage2}
            alt="Three beekeepers in protective suits working among hives in the hills"
            className="aspect-[959/469] max-[465px]:aspect-[2.035] lg:aspect-[1217/625] w-full rounded-[7px] object-cover object-[center_60%]"
          />
        </div>
      </section>

      <div className="h-[61.9px] max-[430px]:h-[41.75px] lg:h-[200px]" />

      <Footer />
    </div>
  )
}
