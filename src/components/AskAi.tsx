import { useEffect, useRef, useState } from 'react';
import type { Lang } from '../data/types';
import { t, ui } from '../i18n';

/**
 * «عندك سؤال؟» / «Ask AI»: the visitor picks one of the preset questions in `ui.askAi.questions`,
 * then an assistant, which opens in a new tab with that question already typed.
 */
const ASSISTANTS = [
  { id: 'claude', name: 'Claude', url: 'https://claude.ai/new?q=', icon: <path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4" /> },
  { id: 'chatgpt', name: 'ChatGPT', url: 'https://chatgpt.com/?q=', icon: <path d="M21 12a9 9 0 1 1-3.5-7.1L21 4v5h-5" /> },
  {
    id: 'perplexity',
    name: 'Perplexity',
    url: 'https://www.perplexity.ai/search?q=',
    icon: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),
  },
  {
    id: 'google',
    name: 'Google AI',
    url: 'https://www.google.com/search?udm=50&q=',
    icon: <path fill="currentColor" stroke="none" d="M12 2c.6 5.4 4.6 9.4 10 10-5.4.6-9.4 4.6-10 10-.6-5.4-4.6-9.4-10-10 5.4-.6 9.4-4.6 10-10z" />,
  },
];

export function AskAi({ lang, open, onClose }: { lang: Lang; open: boolean; onClose: () => void }) {
  const [pick, setPick] = useState(0);
  const firstRef = useRef<HTMLInputElement>(null);
  const qs = ui.askAi.questions;
  const prompt = encodeURIComponent(t(qs[pick].prompt, lang));

  useEffect(() => {
    if (!open) return;
    const back = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';
    const onKey = (e: globalThis.KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const id = window.setTimeout(() => firstRef.current?.closest('fieldset')?.querySelector<HTMLInputElement>('input:checked')?.focus(), 50);
    return () => {
      window.clearTimeout(id);
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
      back?.focus?.();
    };
  }, [open, onClose]);

  return (
    <div
      className="ask-ai"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ask-ai-title"
      hidden={!open}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="ask-ai-card">
        <button type="button" className="ask-ai-close" aria-label={t(ui.close, lang)} onClick={onClose}>
          ×
        </button>
        <h2 id="ask-ai-title">{t(ui.askAi.title, lang)}</h2>
        <p className="ask-ai-sub">{t(ui.askAi.sub, lang)}</p>
        <p className="ask-ai-step">{t(ui.askAi.step1, lang)}</p>
        <fieldset className="ask-ai-qs">
          <legend className="sr">{t(ui.askAi.step1, lang)}</legend>
          {qs.map((q, i) => (
            <label key={i} className="ask-ai-q">
              <input ref={i === 0 ? firstRef : undefined} type="radio" name="ask-ai-q" checked={pick === i} onChange={() => setPick(i)} />
              <span>{t(q.label, lang)}</span>
            </label>
          ))}
        </fieldset>
        <p className="ask-ai-step">{t(ui.askAi.step2, lang)}</p>
        <ul className="ask-ai-list">
          {ASSISTANTS.map((a) => (
            <li key={a.id}>
              <a className="ask-ai-btn" href={a.url + prompt} target="_blank" rel="noopener">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" focusable="false">
                  {a.icon}
                </svg>
                {a.name}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
