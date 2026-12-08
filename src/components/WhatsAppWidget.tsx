import { useEffect, useState } from 'react';
import { ArrowUpRight, MessageCircle, X } from 'lucide-react';

/**
 * Replace with your official NavGenie WhatsApp Business number:
 * Use country code + digits only (no '+', spaces, or dashes), e.g. '919812345678'.
 */
export const WHATSAPP_NUMBER = '910000000000';

const QUICK_PROMPTS = [
  'Plan a custom India itinerary',
  'Ladakh & Spiti expedition',
  'Royal Rajasthan & Kerala circuit',
];

interface WhatsAppWidgetProps {
  visible: boolean;
}

export function WhatsAppWidget({ visible }: WhatsAppWidgetProps) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('Hi NavGenie, I would like to plan an India journey.');

  useEffect(() => {
    if (!visible && open) setOpen(false);
  }, [visible, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const openWhatsApp = (textToSend = message) => {
    const encoded = encodeURIComponent(textToSend.trim() || 'Hi NavGenie, I want to plan a trip.');
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      className="fixed bottom-5 right-5 sm:bottom-7 sm:right-7 z-40 flex flex-col items-end gap-3 transition-all duration-400"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translate3d(0, 0, 0)' : 'translate3d(0, 16px, 0)',
        pointerEvents: visible ? 'auto' : 'none',
      }}
    >
      {/* Expandable Quick-Chat Popover */}
      {open && (
        <div
          role="dialog"
          aria-label="WhatsApp Concierge"
          className="w-[310px] sm:w-[340px] overflow-hidden rounded-2xl border border-white/14 bg-[#11141c]/95 text-white shadow-[0_24px_60px_-12px_rgba(0,0,0,0.75)] backdrop-blur-xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 bg-gradient-to-r from-[#173528] to-[#111924] px-4 py-3.5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#25D366] text-[#07150d] shadow-inner">
                <MessageCircle className="h-4 w-4 fill-current" />
              </span>
              <div>
                <p className="text-xs font-semibold tracking-tight text-white">NavGenie Concierge</p>
                <p className="text-[10px] text-[#7be7a3]">Direct WhatsApp Desk</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close WhatsApp chat"
              className="flex h-7 w-7 items-center justify-center rounded-full text-white/65 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Body */}
          <div className="p-4 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => setMessage(prompt)}
                  className="rounded-full border border-white/12 bg-white/5 px-2.5 py-1 text-[11px] text-white/80 hover:border-[#25D366]/50 hover:bg-[#25D366]/10 hover:text-white transition-colors cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>

            <textarea
              rows={2}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              aria-label="WhatsApp message"
              className="w-full resize-none rounded-xl border border-white/12 bg-black/35 px-3 py-2 text-xs text-white placeholder:text-white/40 focus:border-[#25D366]/60 focus:outline-none"
            />

            <button
              type="button"
              onClick={() => openWhatsApp(message)}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#2be06f] to-[#1eb857] py-2.5 text-xs font-semibold text-[#06180d] shadow-[0_10px_24px_-6px_rgba(37,211,102,0.5),inset_0_1px_0_rgba(255,255,255,0.45)] hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
            >
              <span>Start WhatsApp Chat</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Floating WhatsApp Logo Toggle Button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? 'Close WhatsApp concierge' : 'Chat on WhatsApp'}
        className="group flex h-13 w-13 items-center justify-center rounded-full border border-white/25 bg-gradient-to-b from-[#2ee574] to-[#1ab855] text-white shadow-[0_14px_34px_-6px_rgba(37,211,102,0.55),inset_0_1px_0_rgba(255,255,255,0.5),inset_0_-2px_5px_rgba(0,0,0,0.18)] hover:-translate-y-0.5 hover:scale-105 active:translate-y-0 transition-all duration-200 cursor-pointer"
      >
        {open ? (
          <X className="h-5 w-5 text-white" />
        ) : (
          <svg
            viewBox="0 0 32 32"
            className="h-7 w-7 fill-current drop-shadow-[0_1px_2px_rgba(0,0,0,0.25)]"
            aria-hidden="true"
          >
            <path d="M16.01 3.2C8.95 3.2 3.21 8.94 3.21 16c0 2.26.6 4.46 1.72 6.4L3.1 29.08l6.85-1.8a12.74 12.74 0 0 0 6.06 1.54h.01c7.06 0 12.8-5.74 12.8-12.8 0-3.42-1.33-6.64-3.75-9.06A12.71 12.71 0 0 0 16.01 3.2Zm0 23.45h-.01a10.6 10.6 0 0 1-5.4-1.48l-.39-.23-4.06 1.07 1.08-3.96-.25-.41a10.6 10.6 0 0 1-1.62-5.64c0-5.86 4.77-10.63 10.65-10.63 2.84 0 5.51 1.11 7.52 3.12a10.56 10.56 0 0 1 3.11 7.51c0 5.87-4.77 10.65-10.63 10.65Zm5.84-7.97c-.32-.16-1.89-.93-2.18-1.04-.29-.11-.51-.16-.72.16-.21.32-.83 1.04-1.01 1.25-.19.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.89-1.78-2.21-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.72-1.73-.99-2.37-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66s1.15 3.09 1.31 3.3c.16.21 2.26 3.45 5.47 4.84.76.33 1.36.53 1.82.67.77.24 1.46.21 2.01.13.61-.09 1.89-.77 2.16-1.52.27-.75.27-1.39.19-1.52-.08-.13-.29-.21-.61-.37Z" />
          </svg>
        )}
      </button>
    </div>
  );
}
