import React, { useEffect, useRef } from 'react';

interface AdSenseUnitProps {
  publisherId?: string;
  slotId?: string;
  format?: 'auto' | 'fluid' | 'rectangle' | 'horizontal' | 'vertical';
  layoutKey?: string;
  responsive?: boolean;
  style?: React.CSSProperties;
  className?: string;
  onAdBlockedOrError?: () => void;
}

export function AdSenseUnit({
  publisherId = 'ca-pub-3856832684117355',
  slotId = '1570444956',
  format = 'auto',
  layoutKey,
  responsive = true,
  style = { display: 'block', width: '100%', minHeight: '100px' },
  className = '',
  onAdBlockedOrError,
}: AdSenseUnitProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const adsTriggered = useRef(false);

  const cleanPublisherId = publisherId.startsWith('ca-pub-') 
    ? publisherId 
    : publisherId.startsWith('pub-') 
      ? `ca-${publisherId}` 
      : `ca-pub-${publisherId}`;

  const cleanSlotId = slotId || '1570444956';

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Ensure script tag exists in head
    const scriptId = 'adsense-js-sdk';
    if (!document.getElementById(scriptId)) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.async = true;
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${cleanPublisherId}`;
      script.crossOrigin = 'anonymous';
      document.head.appendChild(script);
    }

    // Ensure global adsbygoogle array exists
    try {
      (window as any).adsbygoogle = (window as any).adsbygoogle || [];
    } catch (e) {
      console.warn('[AdSense] Failed to initialize adsbygoogle:', e);
    }

    // Trigger push for AdSense to render the display ad unit
    if (!adsTriggered.current) {
      try {
        const adsbygoogle = (window as any).adsbygoogle || [];
        adsbygoogle.push({});
        adsTriggered.current = true;
      } catch (err) {
        console.warn('[AdSense] push error or queued:', err);
        if (onAdBlockedOrError) onAdBlockedOrError();
      }
    }
  }, [cleanPublisherId, cleanSlotId, onAdBlockedOrError]);

  return (
    <div 
      ref={containerRef} 
      className={`adsense-outer-wrapper relative w-full flex flex-col justify-center overflow-hidden rounded-xl ${className}`}
    >
      <ins
        className="adsbygoogle"
        style={{ display: 'block', width: '100%', minHeight: '100px', ...style }}
        data-ad-client={cleanPublisherId}
        data-ad-slot={cleanSlotId}
        data-ad-format={format}
        {...(layoutKey ? { 'data-ad-layout-key': layoutKey } : {})}
        data-full-width-responsive={responsive ? 'true' : 'false'}
      />
    </div>
  );
}
