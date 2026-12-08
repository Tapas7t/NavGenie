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

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? 'Close WhatsApp concierge' : 'Chat on WhatsApp'}
        className="group inline-flex items-center gap-2.5 rounded-full border border-white/18 bg-gradient-to-b from-[#171b24]/95 to-[#0b0e14]/95 pl-3 pr-4 py-2.5 text-xs font-medium text-white shadow-[0_14px_34px_-6px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.22)] backdrop-blur-xl hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-b from-[#2be06f] to-[#1eb857] text-[#06180d] shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]">
          {open ? <X className="h-3.5 w-3.5" /> : <MessageCircle className="h-3.5 w-3.5 fill-current" />}
        </span>
        <span className="hidden sm:inline tracking-[-0.01em] text-white/95">WhatsApp</span>
      </button>
    </div>
  );
}
