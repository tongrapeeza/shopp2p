import { useState } from 'react';
import type { LucideIcon } from 'lucide-react';

interface PhotoProps {
  src: string;
  alt: string;
  className?: string;
  icon?: LucideIcon;
  tone?: string;
  loading?: 'lazy' | 'eager';
}

/**
 * Image with a graceful, branded fallback so the page never shows a broken visual
 * if a remote reference photo is unavailable.
 */
export default function Photo({ src, alt, className = '', icon: Icon, tone, loading = 'eager' }: PhotoProps) {
  const [failed, setFailed] = useState(false);
  const base = import.meta.env.BASE_URL || '/';
  const resolvedSrc = src.startsWith('/assets/') ? `${base}${src.slice(1)}` : src;

  if (failed || !src) {
    return (
      <span
        className={`photo-fallback ${className}`}
        style={tone ? { background: tone } : undefined}
        role="img"
        aria-label={alt}
      >
        {Icon ? <Icon size={28} strokeWidth={1.6} /> : <span>{alt.slice(0, 2).toUpperCase()}</span>}
      </span>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      className={className}
      loading={loading}
      onError={() => setFailed(true)}
    />
  );
}
