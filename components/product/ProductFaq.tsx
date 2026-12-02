import React from 'react';
import { ChevronDown } from 'lucide-react';
import Reveal from '@/components/motion/Reveal';

interface FaqItem {
  q: string;
  a: string;
}

interface Props {
  faqs: FaqItem[];
}

export default function ProductFaq({ faqs }: Props) {
  // Schema FAQPage — supaya Google bisa tampilkan Q&A ini sebagai rich
  // snippet, dan AI search (ChatGPT/Perplexity/AI Overview) lebih mudah
  // mengutip jawabannya langsung.
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.a,
      },
    })),
  };

  // Daftar pertanyaan memakai <details> bawaan browser: bisa dibuka dengan keyboard tanpa JavaScript, dan jawabannya tetap ada di HTML untuk mesin pencari.
  return (
    <section className="bg-white py-16 sm:py-24" aria-labelledby="product-faq-title">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-4">
            <h2 id="product-faq-title" className="m-0 text-4xl font-bold leading-[1.05] tracking-[-0.02em] text-ink sm:text-5xl">
              Pertanyaan Umum
            </h2>
            <p className="m-0 mt-3 text-base text-muted">Frequently Asked Questions</p>
          </Reveal>

          <Reveal delay={100} className="lg:col-span-8">
            <div className="border-t border-ink/15">
              {faqs.map((faq, idx) => (
                <details key={idx} className="group border-b border-ink/15">
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 text-lg font-semibold leading-snug text-ink marker:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:py-6 [&::-webkit-details-marker]:hidden">
                    {faq.q}
                    <ChevronDown className="mt-1 size-5 shrink-0 text-muted transition-transform duration-300 group-open:rotate-180 group-open:text-ink" strokeWidth={1.8} aria-hidden="true" />
                  </summary>
                  <p className="m-0 max-w-2xl pb-6 text-base leading-relaxed text-muted sm:text-lg sm:leading-8">{faq.a}</p>
                </details>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
