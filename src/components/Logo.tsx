import { Link } from 'react-router-dom';

interface LogoProps {
  light?: boolean;
  compact?: boolean;
}

export default function Logo({ light = false, compact = false }: LogoProps) {
  return (
    <Link to="/" className={`logo ${light ? 'logo--light' : ''}`} aria-label="ShopP2P home">
      <svg className="logo__mark" viewBox="0 0 64 64" aria-hidden="true">
        <defs>
          <linearGradient id="logo-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ff6a45" />
            <stop offset="1" stopColor="#d8150b" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="16" fill="url(#logo-grad)" />
        <path
          d="M17 24c4-8 16-11 24-4l6 5-7 2-3-3c-5-4-11-2-14 3-2 4 0 9 4 12l3 2-2 7-5-4c-7-5-9-13-6-20Z"
          fill="#fff"
        />
        <path
          d="M47 40c-4 8-16 11-24 4l-6-5 7-2 3 3c5 4 11 2 14-3 2-4 0-9-4-12l-3-2 2-7 5 4c7 5 9 13 6 20Z"
          fill="#fff"
          opacity=".9"
        />
        <circle cx="32" cy="32" r="4.5" fill="#ffd6cc" />
      </svg>
      <span className="logo__text">
        <span className="logo__name">
          Shop<span>P2P</span>
          <small>.com</small>
        </span>
        {!compact && <span className="logo__tag">Global sourcing, verified.</span>}
      </span>
    </Link>
  );
}
