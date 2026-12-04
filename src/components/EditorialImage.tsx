import { useState } from 'react';
import { Camera } from 'lucide-react';

interface EditorialImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function EditorialImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel,
}: EditorialImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className="w-full h-full flex flex-col items-center justify-center bg-[#EFEAE1] text-[#6B655D] p-6 text-center border border-[#E2DDD3]"
        role="img"
        aria-label={alt}
      >
        <Camera className="w-6 h-6 mb-2 text-[#9A4D2E] opacity-70" aria-hidden="true" />
        <p className="text-xs font-medium text-[#44403C] line-clamp-2">
          {fallbackLabel || alt}
        </p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      loading="lazy"
      className={className}
    />
  );
}
