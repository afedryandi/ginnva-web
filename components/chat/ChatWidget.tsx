'use client';

import { useEffect, useRef, useState } from 'react';
import { Info, MessageCircle, SendHorizontal, X } from 'lucide-react';

// ─── Types ───────────────────────────────────────────────────────────────────

type Role = 'user' | 'assistant';

interface Message {
  id: string;
  role: Role;
  text: string;
  isError?: boolean;
}

// ─── Constants ───────────────────────────────────────────────────────────────

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
const WA_NUMBER = '628118681678';
// api.whatsapp.com (bukan wa.me, audit 2026-09-30) -- Meta Pixel butuh domain
// ini spesifik supaya klik tombol WA bisa dilacak sebagai event konversi.
const WA_URL = `https://api.whatsapp.com/send?phone=${WA_NUMBER}&text=${encodeURIComponent('Halo, saya ingin bertanya lebih lanjut tentang produk Ginnva.')}`;

// Dua pesan awal tetap ada di daftar (logika "percakapan belum dimulai" dan penyaringan riwayat ke API bergantung pada id-nya).
// DISCLAIMER tidak tampil sebagai gelembung, melainkan catatan kecil di atas percakapan.
const DISCLAIMER: Message = { id: 'disclaimer', role: 'assistant', text: '' };

const WELCOME: Message = {
  id: 'welcome',
  role: 'assistant',
  text: 'Halo, saya asisten Ginnva. Saya bisa membantu soal produk PPF dan kaca film, garansi, serta cara merawatnya.\n\nAda yang ingin ditanyakan?',
};

const SUGGESTIONS = [
  'Apa itu PPF?',
  'Garansi Window Film berapa lama?',
  'Cara merawat PPF?',
  'Bagaimana cara klaim garansi?',
];

const FOCUS_RING = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

// Avatar bulat kecil bermerek (huruf G) untuk pesan asisten.
function Avatar({ className = 'size-7 text-xs' }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`inline-flex shrink-0 items-center justify-center rounded-full bg-accent font-bold text-white ${className}`}>
      G
    </span>
  );
}

// ─── Component ───────────────────────────────────────────────────────────────

// Bubble chat tetap di kanan bawah (tidak bisa digeser) + panel percakapan. Di ponsel panel memenuhi layar (tombol bubble disembunyikan selama terbuka, ditutup lewat X atau Esc);
// di layar lebar panel melayang di pojok kanan bawah. Warna memakai token proyek (accent, ink, line, alt); hijau hanya pada ikon WhatsApp karena itu warna mereknya.
export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([DISCLAIMER, WELCOME]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const isInitial = messages.length === 2;
  // Id pesan berurutan (bukan Date.now) supaya dua pesan di milidetik yang sama tidak bentrok.
  const idCounter = useRef(0);
  const nextId = (prefix: string) => {
    idCounter.current += 1;
    return `${prefix}_${idCounter.current}`;
  };

  // Posisi tombol dulu bisa digeser dan disimpan di localStorage; sekarang tetap di kanan bawah, jadi sisa posisi lama dihapus.
  useEffect(() => {
    try {
      localStorage.removeItem('ginnva_chat_fab_pos');
    } catch {
      // abaikan
    }
  }, []);

  // Scroll ke atas saat pertama buka, ke bawah saat ada pesan baru
  useEffect(() => {
    if (isInitial) {
      topRef.current?.scrollIntoView({ behavior: 'instant' as ScrollBehavior });
    } else {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading, isInitial]);

  // Fokus input saat panel dibuka; Esc menutup panel.
  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => inputRef.current?.focus(), 300);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  // Auto-resize textarea
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = Math.min(e.target.scrollHeight, 96) + 'px';
  };

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setInput('');
    if (inputRef.current) inputRef.current.style.height = 'auto';

    const userMsg: Message = { id: nextId('u'), role: 'user', text: trimmed };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setLoading(true);

    const history = nextMessages
      .filter((m) => m.id !== 'welcome' && m.id !== 'disclaimer' && !m.isError)
      .map((m) => ({ role: m.role, content: m.text }));

    try {
      const res = await fetch(`${API_BASE}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history }),
      });

      if (!res.ok) throw new Error('server_error');
      const data = await res.json();

      setMessages((prev) => [
        ...prev,
        { id: nextId('a'), role: 'assistant', text: data.reply },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: nextId('e'),
          role: 'assistant',
          isError: true,
          text: 'Maaf, terjadi gangguan. Silakan coba lagi atau hubungi kami via WhatsApp.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const showSuggestions = messages.length === 2;
  const canSend = input.trim().length > 0 && !loading;

  return (
    <>
      {/* ── Panel ──────────────────────────────────────────────────────── */}
      <div
        role="dialog"
        aria-label="Asisten Ginnva"
        inert={!open}
        data-lenis-prevent
        className={`fixed z-300 flex flex-col overflow-hidden border-line bg-white text-ink transition-[opacity,transform,visibility] duration-200 max-sm:inset-0 sm:bottom-24 sm:right-6 sm:h-[560px] sm:max-h-[calc(100svh-7rem)] sm:w-[380px] sm:rounded-2xl sm:border sm:shadow-[0_12px_40px_rgba(0,0,0,0.14)] ${
          open ? 'visible translate-y-0 opacity-100' : 'invisible translate-y-3 opacity-0'
        } origin-bottom-right`}
      >
        {/* Header panel */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-line px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar className="size-9 text-sm" />
            <div className="min-w-0">
              <p className="m-0 text-[15px] font-semibold leading-tight text-ink">Asisten Ginnva</p>
              <p className="m-0 text-xs text-muted">Asisten AI untuk produk dan garansi</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <a
              href={WA_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-3 text-sm font-semibold text-ink transition-colors hover:border-ink/40 ${FOCUS_RING}`}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="#25d366" aria-hidden="true">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
              </svg>
              Sales
            </a>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Tutup chat"
              className={`inline-flex size-9 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-muted transition-colors hover:bg-alt hover:text-ink ${FOCUS_RING}`}
            >
              <X className="size-5" strokeWidth={1.8} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Daftar pesan */}
        <div role="log" aria-live="polite" aria-label="Percakapan" className="flex flex-1 flex-col gap-3 overflow-y-auto overscroll-contain bg-alt px-4 py-4">
          <div ref={topRef} />

          {/* Catatan AI: pengganti gelembung peringatan lama, tetap menyebut jalur WhatsApp untuk informasi resmi dan pemesanan. */}
          <p className="m-0 flex items-start gap-2 text-xs leading-relaxed text-muted">
            <Info className="mt-0.5 size-3.5 shrink-0" strokeWidth={1.8} aria-hidden="true" />
            <span>
              Saya asisten AI, jadi jawaban bisa keliru. Untuk informasi resmi atau pemesanan, hubungi tim lewat{' '}
              <a href={WA_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-ink underline decoration-ink/30 underline-offset-2 hover:decoration-ink">
                WhatsApp
              </a>
              .
            </span>
          </p>

          {messages
            .filter((m) => m.id !== 'disclaimer')
            .map((msg) =>
              msg.role === 'user' ? (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-[80%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-accent px-3.5 py-2.5 text-sm leading-relaxed text-white">{msg.text}</div>
                </div>
              ) : (
                <div key={msg.id} className="flex items-end gap-2">
                  <Avatar />
                  <div
                    className={`max-w-[80%] whitespace-pre-wrap rounded-2xl rounded-bl-md border px-3.5 py-2.5 text-sm leading-relaxed ${
                      msg.isError ? 'border-accent/30 bg-white text-accent' : 'border-line bg-white text-ink'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ),
            )}

          {/* Indikator mengetik */}
          {loading && (
            <div className="flex items-end gap-2" role="status" aria-label="Asisten sedang mengetik">
              <Avatar />
              <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-line bg-white px-4 py-3.5">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="size-1.5 rounded-full bg-muted-2 motion-safe:animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </div>
            </div>
          )}

          {/* Pertanyaan yang sering diajukan */}
          {showSuggestions && !loading && (
            <div className="mt-1">
              <p className="m-0 mb-2 text-xs text-muted">Pertanyaan yang sering diajukan</p>
              <div className="flex flex-wrap gap-2">
                {SUGGESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendMessage(q)}
                    className={`min-h-9 cursor-pointer rounded-full border border-line bg-white px-3.5 text-left text-[13px] font-medium text-ink transition-colors [font:inherit] hover:border-ink/40 ${FOCUS_RING}`}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Kolom input. Ukuran huruf 16px supaya iPhone tidak memperbesar halaman saat kolom difokus. */}
        <div className="flex shrink-0 items-end gap-2 border-t border-line bg-white px-3 py-3">
          <textarea
            ref={inputRef}
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder="Tulis pertanyaan Anda"
            aria-label="Pertanyaan untuk asisten"
            rows={1}
            className="m-0 min-h-11 flex-1 resize-none overflow-y-hidden rounded-xl border border-line bg-alt px-3.5 py-2.5 text-base leading-normal text-ink [font:inherit] placeholder:text-muted-2 focus:border-ink/40 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-accent"
          />
          <button
            type="button"
            onClick={() => sendMessage(input)}
            disabled={!canSend}
            aria-label="Kirim pesan"
            className={`inline-flex size-11 shrink-0 items-center justify-center rounded-full border-0 transition-colors ${FOCUS_RING} ${
              canSend ? 'cursor-pointer bg-accent text-white hover:bg-accent/90' : 'cursor-default bg-line text-muted-2'
            }`}
          >
            <SendHorizontal className="size-5" strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* ── Bubble melayang (posisi tetap)──────────────────────────────── */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Tutup asisten' : 'Buka asisten Ginnva'}
        aria-expanded={open}
        className={`fixed bottom-5 right-5 z-300 inline-flex size-14 cursor-pointer items-center justify-center rounded-full border-0 bg-accent text-white shadow-[0_2px_10px_rgba(0,0,0,0.22)] transition-[background-color,transform] duration-200 hover:bg-accent/90 motion-safe:active:scale-95 sm:bottom-6 sm:right-6 ${FOCUS_RING} ${open ? 'max-sm:hidden' : ''}`}
      >
        <span className="relative block size-6">
          <MessageCircle
            className={`absolute inset-0 size-6 transition-[opacity,transform] duration-200 ${open ? 'scale-50 rotate-90 opacity-0' : 'scale-100 rotate-0 opacity-100'}`}
            strokeWidth={1.8}
            aria-hidden="true"
          />
          <X
            className={`absolute inset-0 size-6 transition-[opacity,transform] duration-200 ${open ? 'scale-100 rotate-0 opacity-100' : 'scale-50 -rotate-90 opacity-0'}`}
            strokeWidth={1.8}
            aria-hidden="true"
          />
        </span>
      </button>
    </>
  );
}
