import React from 'react';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import Reveal from '@/components/motion/Reveal';

// Data kontak. Ubah di sini bila alamat, nomor, atau email berubah.
const PHONE_DISPLAY = '+62 811-8681-678';
const PHONE_TEL = '+628118681678';
const WA_NUMBER = '628118681678';
const EMAIL = 'marketing@ginnva.id';
const ADDRESS = 'Thamrin Business Center, Jl. M.H Thamrin Blok 1 No. 52, PIK 2, Kosambi, Selembaran, Tangerang, Banten 15210';
const WEBSITE = 'www.ginnva.id';

// api.whatsapp.com (bukan wa.me) -- lihat catatan di ChatWidget.tsx.
const WA_URL = `https://api.whatsapp.com/send?phone=${WA_NUMBER}&text=${encodeURIComponent('Halo Ginnva, saya ingin bertanya.')}`;
const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Flagship Store Ginnva Indonesia ${ADDRESS}`)}`;

const FOCUS_RING = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';
const LINK = `text-ink no-underline hover:text-accent ${FOCUS_RING}`;

export default function ContactContent() {
  return (
    <section className="bg-white py-16 sm:py-24" aria-labelledby="contact-title">
      <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <h2 id="contact-title" className="m-0 text-3xl font-bold leading-tight tracking-[-0.02em] text-ink sm:text-4xl">
              PT Ginnva Shield Indonesia
            </h2>

            <dl className="m-0 mt-8 border-t border-ink/15">
              <div className="grid gap-1 border-b border-line py-5 sm:grid-cols-[7rem_1fr] sm:gap-6">
                <dt className="text-sm text-muted sm:pt-0.5">Telepon</dt>
                <dd className="m-0 text-base text-ink sm:text-lg">
                  <a href={`tel:${PHONE_TEL}`} className={LINK}>
                    {PHONE_DISPLAY}
                  </a>
                </dd>
              </div>
              <div className="grid gap-1 border-b border-line py-5 sm:grid-cols-[7rem_1fr] sm:gap-6">
                <dt className="text-sm text-muted sm:pt-0.5">Email</dt>
                <dd className="m-0 break-words text-base text-ink sm:text-lg">
                  <a href={`mailto:${EMAIL}`} className={LINK}>
                    {EMAIL}
                  </a>
                </dd>
              </div>
              <div className="grid gap-1 border-b border-line py-5 sm:grid-cols-[7rem_1fr] sm:gap-6">
                <dt className="text-sm text-muted sm:pt-0.5">Alamat</dt>
                <dd className="m-0 text-base leading-relaxed text-ink sm:text-lg">{ADDRESS}</dd>
              </div>
              <div className="grid gap-1 border-b border-line py-5 sm:grid-cols-[7rem_1fr] sm:gap-6">
                <dt className="text-sm text-muted sm:pt-0.5">Website</dt>
                <dd className="m-0 text-base text-ink sm:text-lg">{WEBSITE}</dd>
              </div>
            </dl>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={WA_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex h-12 items-center justify-center gap-2 rounded-full bg-accent px-6 text-base font-semibold text-white no-underline transition-colors hover:bg-accent/90 ${FOCUS_RING}`}
              >
                <MessageCircle className="size-5" strokeWidth={1.8} aria-hidden="true" />
                Chat WhatsApp
              </a>
              <a
                href={`tel:${PHONE_TEL}`}
                className={`inline-flex h-12 items-center justify-center gap-2 rounded-full border border-ink/25 bg-white px-6 text-base font-semibold text-ink no-underline transition-colors hover:border-ink ${FOCUS_RING}`}
              >
                <Phone className="size-5" strokeWidth={1.8} aria-hidden="true" />
                Telepon
              </a>
              <a
                href={`mailto:${EMAIL}`}
                className={`inline-flex h-12 items-center justify-center gap-2 rounded-full border border-ink/25 bg-white px-6 text-base font-semibold text-ink no-underline transition-colors hover:border-ink ${FOCUS_RING}`}
              >
                <Mail className="size-5" strokeWidth={1.8} aria-hidden="true" />
                Kirim email
              </a>
            </div>
          </Reveal>

          <Reveal delay={100} className="lg:col-span-7">
            <div className="relative h-80 overflow-hidden rounded-xl border border-line bg-alt sm:h-96 lg:h-full lg:min-h-[28rem]">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3967.459351816242!2d106.70506227361535!3d-6.068620459549684!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e6a030025c42b81%3A0xab33d6b0eb2e1130!2sFlagship%20Store%20Ginnva%20Indonesia!5e0!3m2!1sid!2sid!4v1783226085997!5m2!1sid!2sid"
                className="absolute inset-0 size-full border-0"
                allowFullScreen={true}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Lokasi Ginnva Indonesia"
              />
            </div>
            <a
              href={MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={`mt-4 inline-flex items-center gap-2 text-base font-semibold text-ink no-underline hover:text-accent ${FOCUS_RING}`}
            >
              <MapPin className="size-5" strokeWidth={1.8} aria-hidden="true" />
              Buka di Google Maps
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
