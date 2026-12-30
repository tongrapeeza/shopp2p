import { useI18n } from '../i18n';

/** Small crisp SVG flags (emoji flags do not render as flags on Windows). */
export function FlagTH({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={Math.round(size * 0.67)} viewBox="0 0 30 20" aria-hidden="true" className="flag-svg">
      <rect width="30" height="20" fill="#A51931" />
      <rect y="3.33" width="30" height="13.34" fill="#F4F5F8" />
      <rect y="6.67" width="30" height="6.66" fill="#2D2A4A" />
    </svg>
  );
}

export function FlagEN({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={Math.round(size * 0.67)} viewBox="0 0 60 40" aria-hidden="true" className="flag-svg">
      <rect width="60" height="40" fill="#012169" />
      <path d="M0 0 60 40M60 0 0 40" stroke="#fff" strokeWidth="8" />
      <path d="M0 0 60 40M60 0 0 40" stroke="#C8102E" strokeWidth="3.2" />
      <path d="M30 0v40M0 20h60" stroke="#fff" strokeWidth="12" />
      <path d="M30 0v40M0 20h60" stroke="#C8102E" strokeWidth="7" />
    </svg>
  );
}

export default function LanguageSwitch({ compact = false }: { compact?: boolean }) {
  const { lang, setLang, tx } = useI18n();

  return (
    <div
      className={`lang-switch ${compact ? 'lang-switch--compact' : ''}`}
      role="group"
      aria-label={tx('Language selector', 'เลือกภาษา')}
    >
      <button
        type="button"
        className={lang === 'th' ? 'is-active' : ''}
        aria-pressed={lang === 'th'}
        aria-label={tx('Switch to Thai', 'เปลี่ยนเป็นภาษาไทย')}
        title={tx('Thai', 'ภาษาไทย')}
        onClick={() => setLang('th')}
      >
        <FlagTH />
        <span>ไทย</span>
      </button>
      <button
        type="button"
        className={lang === 'en' ? 'is-active' : ''}
        aria-pressed={lang === 'en'}
        aria-label={tx('Switch to English', 'เปลี่ยนเป็นภาษาอังกฤษ')}
        title={tx('English', 'ภาษาอังกฤษ')}
        onClick={() => setLang('en')}
      >
        <FlagEN />
        <span>EN</span>
      </button>
    </div>
  );
}
