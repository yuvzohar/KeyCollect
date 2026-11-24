import React, { useState, useEffect } from 'react';

interface AdsterraUnitProps {
  itemCount: number;
  isPremium: boolean;
  onUpgradeClick?: () => void; // New prop to handle the navigation
}

export function AdsterraUnit({ itemCount, isPremium, onUpgradeClick }: AdsterraUnitProps) {
  const [adHeight, setAdHeight] = useState(150);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data && event.data.type === 'adsterra-resize' && event.data.height) {
        setAdHeight(event.data.height);
      }
    };
    
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  if (isPremium || itemCount < 3) return null;

  const adHtml = `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8">
        <style>
          body, html { margin: 0; padding: 0; display: flex; justify-content: center; align-items: center; background: transparent; overflow: hidden; width: 100%; height: 100%; }
          #container-ecb9e02c67a22ebb5a01f41c93eca5bd { display: flex; justify-content: center; align-items: center; width: 100%; }
        </style>
      </head>
      <body>
        <div id="container-ecb9e02c67a22ebb5a01f41c93eca5bd"></div>
        <script type="text/javascript" data-cfasync="false" async="true" src="https://pl30938866.profitableratecpmnetwork.com/ecb9e02c67a22ebb5a01f41c93eca5bd/invoke.js"></script>
        
        <script>
          const reportHeight = () => {
            const container = document.getElementById('container-ecb9e02c67a22ebb5a01f41c93eca5bd');
            if (container && container.scrollHeight > 50) {
              window.parent.postMessage({ type: 'adsterra-resize', height: container.scrollHeight }, '*');
            }
          };
          
          const observer = new ResizeObserver(reportHeight);
          observer.observe(document.body);
          setInterval(reportHeight, 1500);
        </script>
      </body>
    </html>
  `;

  return (
    <div className="relative w-full flex flex-col md:flex-row items-center my-4 p-2 bg-white border border-[#2ece72]/20 rounded-xl overflow-hidden shadow-sm min-h-[160px]">
      
      <span className="absolute top-3 end-4 text-[11px] text-gray-400 font-medium tracking-wide pointer-events-none z-10">
        Advertisement
      </span>

      <div className="w-full md:w-1/2 flex justify-center items-center p-0 m-0 relative z-0">
        <iframe
          title="Advertisement"
          srcDoc={adHtml}
          width="100%"
          height={adHeight}
          frameBorder="0"
          scrolling="no"
          sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-same-origin"
          style={{ transition: 'height 0.3s ease-in-out' }}
        />
      </div>

      {/* Made this side fully clickable with cursor-pointer and a subtle hover state */}
      <div 
        onClick={onUpgradeClick}
        className="w-full md:w-1/2 flex flex-col items-center justify-center p-4 pt-8 md:pt-4 text-center cursor-pointer hover:bg-gray-50 transition-colors rounded-xl md:rounded-l-none md:rounded-r-xl z-10"
        role="button"
        tabIndex={0}
      >
        <span dir="ltr" className="font-black text-lg md:text-xl text-[#0d1620] tracking-tight mb-3">
          UPGRADE TO PRO WITH NO ADS!
        </span>
        <span dir="ltr" className="text-[13px] md:text-sm text-[#22a053] font-semibold bg-[#2ece72]/15 py-1.5 px-4 rounded-full">
          20%-OFF on Annual plan!
        </span>
      </div>
      
    </div>
  );
}