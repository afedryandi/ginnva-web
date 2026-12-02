'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe2, GraduationCap, TrendingUp } from 'lucide-react';
import Reveal from '@/components/motion/Reveal';

// ─── Data lowongan ───────────────────────────────────────────────────────────
// Lowongan dikelola dari Filament admin panel (menu "Lowongan Kerja") dan
// diambil lewat API. Untuk menambah/edit/hapus lowongan, tidak perlu ubah
// file ini — cukup dari admin panel.

interface JobItem {
  id: number;
  title: string;
  department: string;
  location: string;
  type: string; // Full-time / Part-time / Kontrak
  description: string;
  requirements: string[];
}

const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
const APPLY_EMAIL = 'marketing@ginnva.id';
const WA_NUMBER = '628118681678';

const FOCUS_RING = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';
const BTN_PRIMARY = `inline-flex h-12 cursor-pointer items-center justify-center rounded-full border-0 bg-accent px-7 text-base font-semibold text-white no-underline transition-colors [font:inherit] hover:bg-accent/90 ${FOCUS_RING}`;
const BTN_OUTLINE = `inline-flex h-12 items-center justify-center rounded-full border border-ink/25 bg-white px-7 text-base font-semibold text-ink no-underline transition-colors hover:border-ink ${FOCUS_RING}`;

// Alasan bergabung. Isinya salinan teks lama; ubah di sini bila informasi perusahaan berubah.
const VALUES = [
  {
    icon: Globe2,
    title: 'Brand global',
    text: 'Bagian dari Shanghai Smith Adhesive New Material Co., Ltd., perusahaan publik yang tercatat di Bursa Efek Shanghai.',
  },
  {
    icon: TrendingUp,
    title: 'Pertumbuhan cepat',
    text: 'Berada di fase ekspansi awal berarti kesempatan berkembang dan naik jenjang jauh lebih terbuka.',
  },
  {
    icon: GraduationCap,
    title: 'Pelatihan bersertifikat',
    text: 'Teknisi dan tim sales mendapat pelatihan produk serta sertifikasi resmi berstandar Ginnva.',
  },
];

// ─── Component ───────────────────────────────────────────────────────────────

export default function CareerContent() {
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetch(`${baseUrl}/api/job-openings`, { headers: { Accept: 'application/json' } })
      .then(async (res) => {
        const json = await res.json();
        if (res.ok && json.success && !cancelled) {
          setJobs(json.data as JobItem[]);
        }
      })
      .catch(() => {
        // Dibiarkan kosong kalau API gagal — halaman tetap menampilkan
        // empty state + CTA lamaran spontan, sama seperti pola News.
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  // api.whatsapp.com (bukan wa.me, audit 2026-09-30) -- lihat catatan di ChatWidget.tsx.
  const waFor = (position: string) =>
    `https://api.whatsapp.com/send?phone=${WA_NUMBER}&text=${encodeURIComponent(
      `Halo, saya ingin melamar posisi ${position} di Ginnva Indonesia.`
    )}`;

  // mailto: hanya bekerja kalau perangkat punya aplikasi email default.
  // Supaya klik selalu memberi hasil, kita salin alamat email ke clipboard
  // dan tampilkan notifikasi — lalu tetap coba buka mail client sebagai
  // bonus (kalau ada). User yang tanpa mail client tetap dapat alamatnya.
  const handleEmailApply = async (subject: string) => {
    try {
      await navigator.clipboard.writeText(APPLY_EMAIL);
      setToast(`Alamat email disalin: ${APPLY_EMAIL}`);
    } catch {
      setToast(`Kirim lamaran ke: ${APPLY_EMAIL}`);
    }
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 4000);

    // Coba buka mail client (silent kalau tidak ada — tidak error).
    window.location.href = `mailto:${APPLY_EMAIL}?subject=${encodeURIComponent(subject)}`;
  };

  return (
    <>
      {/* ===================== INTRO ===================== */}
      <section className="bg-white py-20 sm:py-28" aria-labelledby="career-intro-title">
        <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-16">
            <Reveal className="lg:col-span-6">
              <h2 id="career-intro-title" className="m-0 text-4xl font-bold leading-[1.05] tracking-[-0.02em] text-ink sm:text-5xl">
                Tumbuh Bersama Ginnva
              </h2>
              <p className="m-0 mt-3 text-base text-muted">Grow With Us</p>
            </Reveal>
            <Reveal delay={100} className="lg:col-span-6">
              <p className="m-0 max-w-xl text-base leading-relaxed text-muted sm:text-lg sm:leading-8">
                Ginnva Shield Indonesia adalah bagian dari jaringan global Ginnva yang hadir di lebih dari 100 negara. Sebagai brand yang baru berekspansi ke
                Indonesia, kami sedang membangun tim terbaik, dan setiap orang yang bergabung hari ini akan menjadi fondasi pertumbuhan kami ke depan.
              </p>
            </Reveal>
          </div>

          <Reveal as="ul" delay={80} className="m-0 mt-14 grid list-none grid-cols-1 border-t border-ink/15 p-0 sm:mt-20 md:grid-cols-3">
            {VALUES.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className={`m-0 py-7 md:py-8 ${i > 0 ? 'border-t border-ink/15 md:border-l md:border-t-0 md:pl-8' : ''} ${i < 2 ? 'md:pr-8' : ''}`}>
                <Icon className="size-7 text-accent" strokeWidth={1.8} aria-hidden="true" />
                <h3 className="m-0 mt-4 text-xl font-semibold text-ink">{title}</h3>
                <p className="m-0 mt-2 text-base leading-relaxed text-muted">{text}</p>
              </li>
            ))}
          </Reveal>
        </div>
      </section>

      {/* ===================== LOWONGAN ===================== */}
      <section className="bg-alt py-20 sm:py-28" aria-labelledby="career-jobs-title">
        <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <Reveal className="mb-10 sm:mb-14">
            <h2 id="career-jobs-title" className="m-0 text-4xl font-bold leading-[1.05] tracking-[-0.02em] text-ink sm:text-5xl">
              Posisi yang Tersedia
            </h2>
            <p className="m-0 mt-3 text-base text-muted">Open Positions</p>
          </Reveal>

          {loading ? (
            <p role="status" className="m-0 py-10 text-base text-muted">
              Memuat lowongan…
            </p>
          ) : jobs.length === 0 ? (
            <div className="max-w-2xl border-y border-line py-10">
              <p className="m-0 text-xl font-semibold text-ink">Belum ada lowongan saat ini</p>
              <p className="m-0 mt-2 text-base leading-relaxed text-muted">
                Kami belum membuka posisi baru, tetapi Anda tetap bisa mengirim lamaran spontan lewat bagian di bawah ini.
              </p>
            </div>
          ) : (
            <ul className="m-0 list-none border-t border-ink/15 p-0">
              {jobs.map((job, idx) => {
                const isOpen = openIdx === idx;
                const panelId = `job-panel-${job.id}`;
                return (
                  <li key={job.id} className="m-0 border-b border-ink/15">
                    <button
                      type="button"
                      onClick={() => setOpenIdx(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      className={`flex w-full cursor-pointer items-center justify-between gap-6 border-0 bg-transparent px-0 py-6 text-left [font:inherit] sm:py-7 ${FOCUS_RING}`}
                    >
                      <span className="min-w-0">
                        <span className="block text-xl font-semibold leading-snug text-ink sm:text-2xl">{job.title}</span>
                        <span className="mt-3 flex flex-wrap gap-2">
                          <span className="rounded-full border border-line bg-white px-3 py-1 text-sm text-muted">{job.department}</span>
                          <span className="rounded-full border border-line bg-white px-3 py-1 text-sm text-muted">{job.location}</span>
                          <span className="rounded-full border border-accent/40 bg-white px-3 py-1 text-sm font-medium text-accent">{job.type}</span>
                        </span>
                      </span>
                      <ChevronDown
                        className={`size-6 shrink-0 text-muted transition-transform duration-300 ${isOpen ? 'rotate-180 text-ink' : ''}`}
                        strokeWidth={1.8}
                        aria-hidden="true"
                      />
                    </button>

                    <div
                      id={panelId}
                      inert={!isOpen}
                      className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
                    >
                      <div className="overflow-hidden">
                        <div className="max-w-3xl pb-8 sm:pb-10">
                          <p className="m-0 text-base leading-relaxed text-muted sm:text-lg sm:leading-8">{job.description}</p>

                          {job.requirements?.length ? (
                            <>
                              <h3 className="m-0 mt-6 text-base font-semibold text-ink">Kualifikasi</h3>
                              <ul className="m-0 mt-3 list-none p-0">
                                {job.requirements.map((req, rIdx) => (
                                  <li key={rIdx} className="m-0 flex items-start gap-3 py-1.5 text-base leading-relaxed text-ink/85">
                                    <Check className="mt-1 size-4 shrink-0 text-accent" strokeWidth={2} aria-hidden="true" />
                                    {req}
                                  </li>
                                ))}
                              </ul>
                            </>
                          ) : null}

                          <div className="mt-8 flex flex-wrap gap-3">
                            <button type="button" onClick={() => handleEmailApply(`Lamaran Kerja — ${job.title}`)} className={BTN_PRIMARY}>
                              Lamar lewat email
                            </button>
                            <a href={waFor(job.title)} target="_blank" rel="noopener noreferrer" className={BTN_OUTLINE}>
                              Tanya lewat WhatsApp
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      {/* ===================== LAMARAN SPONTAN ===================== */}
      <section className="bg-white py-20 sm:py-28" aria-labelledby="career-open-title">
        <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <Reveal className="grid items-center gap-8 border-y border-ink/15 py-12 lg:grid-cols-12 lg:gap-16 lg:py-16">
            <div className="lg:col-span-8">
              <h2 id="career-open-title" className="m-0 text-3xl font-bold leading-tight tracking-[-0.02em] text-ink sm:text-4xl">
                Tidak menemukan posisi yang cocok?
              </h2>
              <p className="m-0 mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg sm:leading-8">
                Kami selalu terbuka untuk talenta terbaik. Kirimkan CV dan portofolio Anda, dan kami akan menghubungi bila ada posisi yang sesuai.
              </p>
            </div>
            <div className="lg:col-span-4 lg:justify-self-end">
              <button type="button" onClick={() => handleEmailApply('Lamaran Spontan — Ginnva Indonesia')} className={`${BTN_PRIMARY} max-w-full`}>
                Kirim CV ke {APPLY_EMAIL}
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Pemberitahuan alamat email disalin */}
      {toast ? (
        <div role="status" className="fixed bottom-6 left-1/2 z-300 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-2.5 rounded-full bg-ink px-5 py-3 text-sm font-medium text-white max-sm:bottom-24">
          <Check className="size-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
          {toast}
        </div>
      ) : null}
    </>
  );
}
