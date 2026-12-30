import { useI18n } from '../i18n';
import { useFontSize, type FontSize } from '../fontSize';

const options: { id: FontSize; label: string }[] = [
  { id: 'sm', label: 'A−' },
  { id: 'md', label: 'A' },
  { id: 'lg', label: 'A+' },
];

export default function FontSizeSwitch({ compact = false }: { compact?: boolean }) {
  const { fontSize, setFontSize } = useFontSize();
  const { tx } = useI18n();

  const titles: Record<FontSize, string> = {
    sm: tx('Smaller text', 'ตัวเล็กลง'),
    md: tx('Default text size', 'ขนาดตัวอักษรมาตรฐาน'),
    lg: tx('Larger text', 'ตัวใหญ่ขึ้น'),
  };

  const groupLabel: Record<FontSize, string> = {
    sm: tx('Font size: smaller', 'ขนาดตัวอักษร: เล็กลง'),
    md: tx('Font size: standard', 'ขนาดตัวอักษร: มาตรฐาน'),
    lg: tx('Font size: larger', 'ขนาดตัวอักษร: ใหญ่ขึ้น'),
  };

  return (
    <div
      className={`font-switch ${compact ? 'font-switch--compact' : ''}`}
      role="group"
      aria-label={tx('Text size', 'ขนาดตัวอักษร')}
    >
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          className={`font-switch__btn font-switch__btn--${o.id} ${fontSize === o.id ? 'is-active' : ''}`}
          aria-pressed={fontSize === o.id}
          aria-label={groupLabel[o.id]}
          title={`${titles[o.id]} (${o.id === 'sm' ? '17' : o.id === 'md' ? '19' : '21'}px)`}
          onClick={() => setFontSize(o.id)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
