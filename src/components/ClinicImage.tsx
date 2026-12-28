import { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';

interface ClinicImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  initials?: string;
}

export function ClinicImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel,
  initials,
}: ClinicImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#E6F1FB] via-[#DCEBFA] to-[#CBDFF6] text-[#0C2340] ${className}`}
        role="img"
        aria-label={alt}
      >
        {initials ? (
          <span className="font-display text-4xl font-semibold tracking-tight text-[#0B63B6]">
            {initials}
          </span>
        ) : (
          <ShieldCheck className="h-10 w-10 text-[#0B63B6]/70" strokeWidth={1.5} />
        )}
        {fallbackLabel && (
          <span className="mt-2 px-4 text-center text-xs font-medium text-[#334155]">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}
