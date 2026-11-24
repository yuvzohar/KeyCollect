import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ExternalLink, ShieldCheck, Play, Award, HelpCircle } from 'lucide-react';
import { adService, RealAdCreative } from '../services/adService';
import { AdSenseUnit } from './AdSenseUnit';
import { safeLocalStorageGetItem } from '../lib/storage';
import { checkIsPremiumActive } from '../utils/tenantHelpers';

interface AdInterstitialProps {
  isVisible: boolean;
  onDismiss: () => void;
}

function getIsPremium(): boolean {
  try {
    const profileStr = safeLocalStorageGetItem('property_genius_profile');
    if (!profileStr) return false;
    const profile = JSON.parse(profileStr);
    return checkIsPremiumActive(profile);
  } catch (e) {
    return false;
  }
}

export function AdInterstitial({ isVisible, onDismiss }: AdInterstitialProps) {
  const [countdown, setCountdown] = useState(5);
  const [canClose, setCanClose] = useState(false);
  const [creative, setCreative] = useState<RealAdCreative | null>(null);
  const [selectedNetwork, setSelectedNetwork] = useState('admob');
  const [config, setConfig] = useState(adService.getConfig());
  const [isPremium, setIsPremium] = useState(false);

  useEffect(() => {
    setIsPremium(getIsPremium());
  }, [isVisible]);

  useEffect(() => {
    if (isVisible) {
      // If premium, automatically dismiss layout instantly without blocking the flow!
      if (getIsPremium()) {
        onDismiss();
        return;
      }

      setCountdown(5);
      setCanClose(false);
      
      const configObj = adService.getConfig();
      setConfig(configObj);

      // Select a random enabled meditated network
      const activeNetworks = configObj.networks.filter(n => n.enabled);
      let chosenNetwork = 'admob';
      if (activeNetworks.length > 0) {
        const idx = Math.floor(Math.random() * activeNetworks.length);
        chosenNetwork = activeNetworks[idx].id;
        setSelectedNetwork(chosenNetwork);
      }

      adService.registerImpression(chosenNetwork);

      // Select creative
      const adCreative = adService.getCreativeForPlacement('property');
      setCreative(adCreative);

      const timer = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            setCanClose(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [isVisible]);

  const handleActionClick = () => {
    adService.registerClick(selectedNetwork);
    if (creative?.clickUrl) {
      window.open(creative.clickUrl, '_blank', 'noopener,noreferrer');
    }
    onDismiss();
  };

  if (isPremium) return null;
  if (!isVisible || !config.globalEnabled) return null;

  const currentNetworkName = config.networks.find(n => n.id === selectedNetwork)?.name || 'Google AdMob';

  return (
    <AnimatePresence>
      <div key="adinterstitial-div-l125" className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-[#070b07]/85 backdrop-blur-md select-none overflow-y-auto w-full h-full">
        {/* Ad Card container */}
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-[#121814] w-full max-w-lg md:max-w-4xl md:h-[480px] rounded-[28px] border border-[#232a24] p-6 md:p-8 shadow-2xl relative flex flex-col justify-between overflow-hidden transition-all duration-300"
        >
          {/* Main Layout wrapper: Stacks on mobile, splits side-by-side on desktop */}
          <div className="flex-1 flex flex-col md:flex-row min-h-0 md:gap-8">
            
            {/* Left Column (Landscape Image / Media) - Stretches on Desktop, Stacks on Mobile */}
            <div className="w-full md:w-1/2 flex flex-col h-full min-h-[160px] md:min-h-0 justify-center">
              <div className="w-full h-full relative aspect-[16/10] md:aspect-auto md:h-full bg-[#1a211b] rounded-2xl overflow-hidden border border-[#232a24]/60 group flex flex-col justify-center">
                {creative?.mediaUrl ? (
                  <img 
                    src={creative.mediaUrl} 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                    alt="Ad Content" 
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <img 
                    src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&q=80&w=1200" 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                    alt="Ad Content" 
                    referrerPolicy="no-referrer"
                  />
                )}
                {/* Visual Video Play Overlay for high-end feel */}
                <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                  <button 
                    onClick={handleActionClick}
                    className="w-14 h-14 bg-[#2ecc71] hover:bg-[#27ae60] text-black rounded-full flex items-center justify-center shadow-lg hover:scale-110 active:scale-95 transition-all duration-300"
                  >
                    <Play size={24} fill="currentColor" className="ml-1 text-black" />
                  </button>
                </div>

                {/* Ad Badge overlay */}
                <div className="absolute bottom-3 left-3 flex gap-2">
                   <div className="bg-black/70 backdrop-blur-md px-2.5 py-0.5 rounded-full border border-white/5 flex items-center gap-1 shadow-md">
                      <Award size={10} className="text-[#f1c40f]" />
                      <span className="text-[8px] font-black text-white uppercase tracking-wider">Editor's Choice</span>
                   </div>
                </div>
              </div>
            </div>

            {/* Right Column (Details, Action and Footer) */}
            <div className="w-full md:w-1/2 flex flex-col justify-between mt-5 md:mt-0 min-h-0">
              
              {/* Header inside right column */}
              <div className="flex items-center justify-between pb-4 border-b border-[#232a24]/50">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 bg-[#2ecc71]/10 rounded-lg flex items-center justify-center text-[#2ecc71]">
                    {config.testMode ? <HelpCircle size={15} /> : <ShieldCheck size={15} />}
                  </div>
                  <div className="text-left">
                    <span className="text-[10px] font-black text-[#2ecc71] uppercase tracking-wider block">
                      {config.testMode ? 'AdMob Test Mediation' : 'Premium Sponsored Interstitial'}
                    </span>
                    <span className="text-[8px] font-bold text-[#869486] uppercase tracking-widest block mt-0.5">
                      via {currentNetworkName}
                    </span>
                  </div>
                </div>
                
                <button 
                  type="button"
                  onClick={canClose ? onDismiss : undefined}
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                    canClose 
                      ? 'bg-black/40 text-gray-400 hover:text-white hover:bg-black/60 border border-white/5' 
                      : 'bg-[#2ecc71]/20 text-[#2ecc71] font-extrabold border border-[#2ecc71]/30 animate-pulse'
                  }`}
                >
                  {canClose ? <X size={15} /> : <span className="text-[10px] font-bold text-white">{countdown}</span>}
                </button>
              </div>

              {/* Main AdSense Display Ad Component */}
              <div className="py-4 md:py-6 flex-1 flex flex-col justify-center text-center md:text-left min-h-[120px]">
                <AdSenseUnit
                  publisherId="ca-pub-3856832684117355"
                  slotId="1570444956"
                  format="auto"
                  responsive={true}
                  style={{ display: 'block', width: '100%', minHeight: '120px' }}
                />
              </div>

              {/* Action Button & Footer inside right column */}
              <div className="space-y-4">
                {!config.testMode && (
                  <button 
                    onClick={handleActionClick}
                    className="w-full bg-[#2ecc71] hover:bg-[#27ae60] h-12 rounded-xl flex items-center justify-center gap-2 text-[#051109] font-black uppercase tracking-wider text-xs shadow-md shadow-[#2ecc71]/10 active:scale-[0.98] transition-all"
                  >
                     {creative?.callToAction || 'View Catalog'}
                     <ExternalLink size={14} />
                  </button>
                )}

                <div className="pt-3 border-t border-[#232a24]/30 text-center space-y-0.5">
                   <p className="text-[8px] font-bold text-[#445245] uppercase tracking-wider leading-none">
                     Free sponsorship • Powered by Google AdSense
                   </p>
                   <p className="text-[7/10px] font-bold text-[#354036] uppercase tracking-widest block leading-none">
                     {config.testMode ? `Google AdSense | Test Mode` : `Sponsored via Google AdSense (pub-3856832684117355)`}
                   </p>
                </div>
              </div>

            </div>

          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
