import React, {useState} from 'react';
import {Package} from 'lucide-react';
import {sanitizeHttpUrl} from '../utils/security';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  iconSize?: number;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  fallbackLabel,
  iconSize = 28,
}) => {
  const [hasError, setHasError] = useState(false);
  const safeSrc = sanitizeHttpUrl(src);

  if (!safeSrc || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#192338] via-[#121A2B] to-[#0B101B] text-slate-400 select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <Package size={iconSize} className="opacity-50 mb-1.5 text-[var(--accent-color)]" />
        {fallbackLabel ? (
          <span className="px-2 text-center text-[11px] font-medium text-slate-400 line-clamp-2">
            {fallbackLabel}
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <img
      src={safeSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setHasError(true)}
      className={className}
    />
  );
};
