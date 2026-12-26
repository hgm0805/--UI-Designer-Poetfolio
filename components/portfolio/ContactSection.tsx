import { sitePath } from '@/data/site-path';

export function ContactSection() {
  return (
    <section
      id="contact"
      data-water-surface
      className="flow-section grid min-h-[100svh] place-items-center overflow-hidden bg-black"
    >
      <div className="contact-stage">
        <img
          data-water-source
          src={sitePath('/last-page.png')}
          alt="联系与合作页面设计稿"
          className="absolute inset-0 block h-full w-full object-contain"
        />

        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-[39.3519%] h-[8.3334%] overflow-hidden bg-black"
        >
          <div className="contact-marquee-track">
            <img
              src={sitePath('/contact-marquee.png')}
              alt=""
              className="block h-full w-auto max-w-none shrink-0 select-none"
              draggable={false}
              height={762}
              width={32768}
            />
            <img
              src={sitePath('/contact-marquee.png')}
              alt=""
              className="block h-full w-auto max-w-none shrink-0 select-none"
              draggable={false}
              height={762}
              width={32768}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
