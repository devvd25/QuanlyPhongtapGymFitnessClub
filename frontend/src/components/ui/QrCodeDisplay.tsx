import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import QRCode from 'qrcode';

interface QrCodeDisplayProps {
  value: string;
  size?: number;
  alt?: string;
  className?: string;
  downloadLabel?: string;
}

export function QrCodeDisplay({
  value,
  size = 180,
  alt,
  className = 'h-44 w-44 rounded-xl border-4 border-white bg-white p-1',
  downloadLabel,
}: QrCodeDisplayProps) {
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(value || 'PULSEFIT', {
      width: Math.max(size, 320),
      margin: 2,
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
        className={`${className} flex items-center justify-center font-mono text-xs text-slate-600`}
      >
        {value}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-2.5">
      <img src={dataUrl} alt={alt ?? `QR ${value}`} className={className} />
      {downloadLabel ? (
        <a
          href={dataUrl}
          download={`${value || 'member-qr'}.png`}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          {downloadLabel}
        </a>
      ) : null}
    </div>
  );
}
