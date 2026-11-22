import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

interface QrCodeDisplayProps {
  value: string;
  size?: number;
  alt?: string;
  className?: string;
}

export function QrCodeDisplay({
  value,
  size = 180,
  alt,
  className = 'h-44 w-44 rounded-xl border-4 border-white bg-white p-1',
}: QrCodeDisplayProps) {
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(value || 'PULSEFIT', {
      width: size,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#09090B',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        if (active) setDataUrl('');
      });

    return () => {
      active = false;
    };
  }, [value, size]);

  if (!dataUrl) {
    return (
      <div
        aria-label={alt ?? `QR ${value}`}
        className={`${className} flex items-center justify-center text-xs font-mono text-slate-600`}
      >
        {value}
      </div>
    );
  }

  return <img src={dataUrl} alt={alt ?? `QR ${value}`} className={className} />;
}
