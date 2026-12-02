'use client';

import React, { useState } from 'react';
import { Check, Loader2, Package, TrendingUp, Wrench } from 'lucide-react';
import { getAttribution, trackEvent } from '@/lib/tracking';
import Reveal from '@/components/motion/Reveal';

const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const FOCUS_RING = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';
const CONTROL = `block w-full rounded-lg border border-ink/25 bg-white px-4 text-base text-ink placeholder:text-muted-2 focus:border-ink ${FOCUS_RING}`;
const INPUT = `${CONTROL} h-12`;
const TEXTAREA = `${CONTROL} min-h-28 resize-y py-3 leading-relaxed`;

// Keuntungan menjadi mitra. Isinya salinan teks lama; ubah di sini bila ketentuan kemitraan berubah.
const BENEFITS = [
  { icon: Package, title: 'Produk premium', desc: 'Akses ke seluruh lini produk Ginnva termasuk PPF, Car Window Film, dan Color Change Film.' },
  { icon: Wrench, title: 'Dukungan teknis', desc: 'Pelatihan instalasi, materi marketing, dan support teknis dari tim Ginnva.' },
  { icon: TrendingUp, title: 'Margin kompetitif', desc: 'Harga grosir dealer dengan margin yang kompetitif dan target yang realistis.' },
];

function Field({ id, label, hint, className = '', children }: { id: string; label: string; hint?: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-ink">
        {label}
        {hint ? <span className="font-normal text-muted"> ({hint})</span> : null}
      </label>
      {children}
    </div>
  );
}

export default function PartnershipForm() {
  const [form, setForm] = useState({
    applicant_name: '',
    phone_number: '',
    email: '',
    city: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch(`${baseUrl}/api/partnership/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...form, attribution: getAttribution() }),
      });
      const json = await res.json();
      if (!res.ok) {
        const firstError = json.errors
          ? Object.values(json.errors as Record<string, string[]>)[0]?.[0]
          : json.message;
        throw new Error(firstError || 'Gagal mengirim pengajuan.');
      }
      setSuccess(true);
      trackEvent('generate_lead', { lead_type: 'partnership', currency: 'IDR' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan koneksi.');
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    return (
      <section className="bg-white py-20 sm:py-28" aria-label="Pengajuan terkirim">
        <div role="status" className="mx-auto max-w-xl px-5 text-center sm:px-8">
          <span className="mx-auto inline-flex size-12 items-center justify-center rounded-full border border-line bg-alt text-accent">
            <Check className="size-6" strokeWidth={2} aria-hidden="true" />
          </span>
          <h2 className="m-0 mt-5 text-3xl font-bold tracking-[-0.02em] text-ink sm:text-4xl">Pengajuan terkirim</h2>
          <p className="m-0 mt-3 text-base leading-relaxed text-muted sm:text-lg">Pengajuan kemitraan Anda telah berhasil dikirim. Tim kami akan segera menghubungi Anda.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-white py-16 sm:py-24" aria-labelledby="partner-title">
      <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-20">
          {/* Keuntungan menjadi mitra */}
          <Reveal className="lg:col-span-5">
            <h2 id="partner-title" className="m-0 text-4xl font-bold leading-[1.05] tracking-[-0.02em] text-ink sm:text-5xl">
              Jadi mitra dealer Ginnva
            </h2>
            <p className="m-0 mt-4 max-w-md text-base leading-relaxed text-muted sm:text-lg sm:leading-8">
              Daftarkan kota atau wilayah yang Anda minati. Tim kami akan menghubungi Anda dalam 1–3 hari kerja.
            </p>

            <ul className="m-0 mt-10 list-none border-t border-ink/15 p-0">
              {BENEFITS.map(({ icon: Icon, title, desc }) => (
                <li key={title} className="m-0 flex items-start gap-4 border-b border-ink/15 py-6">
                  <Icon className="mt-0.5 size-6 shrink-0 text-accent" strokeWidth={1.8} aria-hidden="true" />
                  <div>
                    <h3 className="m-0 text-lg font-semibold text-ink">{title}</h3>
                    <p className="m-0 mt-1 text-base leading-relaxed text-muted">{desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>

          {/* Formulir */}
          <Reveal delay={100} className="lg:col-span-7">
            <form onSubmit={handleSubmit} className="rounded-xl border border-line bg-white p-6 sm:p-10">
              <h3 className="m-0 text-2xl font-bold tracking-[-0.01em] text-ink">Formulir pengajuan kemitraan</h3>
              <p className="m-0 mt-2 text-base text-muted">Semua kolom wajib diisi, kecuali pesan.</p>

              <div className="mt-8 grid gap-5 sm:grid-cols-2">
                <Field id="applicant_name" label="Nama lengkap" className="sm:col-span-2">
                  <input
                    id="applicant_name"
                    name="applicant_name"
                    type="text"
                    autoComplete="name"
                    required
                    value={form.applicant_name}
                    onChange={handleChange}
                    placeholder="Nama Anda"
                    className={INPUT}
                  />
                </Field>

                <Field id="phone_number" label="Nomor WhatsApp">
                  <input
                    id="phone_number"
                    name="phone_number"
                    type="tel"
                    autoComplete="tel"
                    inputMode="tel"
                    required
                    value={form.phone_number}
                    onChange={handleChange}
                    placeholder="08xxxxxxxxxx"
                    className={INPUT}
                  />
                </Field>

                <Field id="email" label="Email">
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    spellCheck={false}
                    required
                    value={form.email}
                    onChange={handleChange}
                    placeholder="nama@email.com"
                    className={INPUT}
                  />
                </Field>

                <Field id="city" label="Kota atau wilayah yang diminati" className="sm:col-span-2">
                  <input
                    id="city"
                    name="city"
                    type="text"
                    autoComplete="address-level2"
                    required
                    value={form.city}
                    onChange={handleChange}
                    placeholder="Mis. Jakarta Selatan, Surabaya"
                    className={INPUT}
                  />
                </Field>

                <Field id="message" label="Pesan atau pertanyaan" hint="opsional" className="sm:col-span-2">
                  <textarea
                    id="message"
                    name="message"
                    rows={4}
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Ceritakan latar belakang usaha Anda atau pertanyaan terkait kemitraan…"
                    className={TEXTAREA}
                  />
                </Field>
              </div>

              {error ? (
                <div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3.5 text-red-800">
                  <p className="m-0 text-sm font-semibold">Pengajuan belum terkirim</p>
                  <p className="m-0 mt-1 text-sm leading-relaxed">{error}</p>
                </div>
              ) : null}

              <button
                type="submit"
                disabled={submitting}
                className={`mt-6 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-accent px-7 text-base font-semibold text-white transition-colors [font:inherit] hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS_RING}`}
              >
                {submitting ? <Loader2 className="size-5 animate-spin" strokeWidth={1.8} aria-hidden="true" /> : null}
                {submitting ? 'Mengirim…' : 'Kirim pengajuan'}
              </button>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
