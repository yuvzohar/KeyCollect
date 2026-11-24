// Source: Google Maps Platform Code Assist
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Compass, Search, MapPin, X, Navigation, RefreshCw, 
  RotateCw, Play, Pause, AlertCircle, Building
} from 'lucide-react';
import { useMapsLibrary } from '@vis.gl/react-google-maps';
import { useLanguage } from '../lib/LanguageContext';
import { Property, UserProfile } from '../types';
import { GOOGLE_MAPS_API_KEY } from './PropertyMapMarkers';
import { logAnalyticsEvent } from '../lib/firebase';

export interface StreetExplorerDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  properties?: Property[];
  userProfile?: UserProfile;
  initialLocation?: { lat: number; lng: number } | string;
}

export function StreetExplorerDrawer({
  isOpen,
  onClose,
  properties = [],
  userProfile,
  initialLocation
}: StreetExplorerDrawerProps) {
  const { theme, language, isRTL } = useLanguage();
  const isLight = theme === 'light';

  // Load Maps SDK libraries via react-google-maps hook
  const streetViewLib = useMapsLibrary('streetView');
  const geocodingLib = useMapsLibrary('geocoding');

  // Container refs where Street View Panorama attaches
  const panoContainerRef = useRef<HTMLDivElement | null>(null);
  const attachedElementRef = useRef<HTMLDivElement | null>(null);
  const panoramaInstanceRef = useRef<any>(null);
  const autoTourTimerRef = useRef<any>(null);

  // Search & Navigation States
  const [searchInput, setSearchInput] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [currentLocationName, setCurrentLocationName] = useState('Rothschild Blvd, Tel Aviv');
  const [activeCoords, setActiveCoords] = useState<{ lat: number; lng: number }>({ lat: 32.0634, lng: 34.7725 });
  const [currentHeading, setCurrentHeading] = useState(45);
  const [currentPitch, setCurrentPitch] = useState(5);
  const [isAutoTouring, setIsAutoTouring] = useState(false);
  const [, setIsPanoReady] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Localization Dictionary without external branding
  const txt = {
    title: language === 'he' ? 'סייר רחובות' : language === 'ar' ? 'مستكشف الشوارع 360°' : 'Street Explorer',
    subtitle: language === 'he' ? 'סיור פנורמי וירטואלי 360°' : language === 'ar' ? 'جولة بانورامية تفاعلية 360°' : 'Interactive 360° Panoramic Explorer',
    searchPlaceholder: language === 'he' ? 'הקלד כתובת, רחוב או עיר לחיפוש...' : language === 'ar' ? 'ابحث عن أي عنوان أو شارع أو معلم...' : 'Search any street address, landmark or city...',
    searchBtn: language === 'he' ? 'חפש' : language === 'ar' ? 'استكشاف' : 'Explore',
    locating: language === 'he' ? 'מאתר...' : language === 'ar' ? 'جارٍ التحديد...' : 'Locating...',
    myProperties: language === 'he' ? 'הנכסים שלי' : language === 'ar' ? 'عقاراتي' : 'My Properties',
    currentLocation: language === 'he' ? 'מיקום נוכחי' : language === 'ar' ? 'الموقع الحالي' : 'Current Location',
    autoTour: language === 'he' ? 'סיור אוטומטי 360°' : language === 'ar' ? 'جولة تلقائية 360°' : '360° Auto Tour',
    stopTour: language === 'he' ? 'עצור סיור' : language === 'ar' ? 'إيقاف الجولة' : 'Stop Tour',
    resetView: language === 'he' ? 'איפוס כיוון' : language === 'ar' ? 'إعادة ضبط الزاوية' : 'Reset View',
    noStreetView: language === 'he' ? 'לא נמצא צילום רחוב ישיר עבור נקודה זו. נסה כתובת אחרת.' : language === 'ar' ? 'لا يتوفر تصوير بانورامي مباشر 360° في هذا الموقع بدقة. جرب عنواناً آخر.' : 'No direct 360° street view available at this exact spot. Try another address.',
    streetViewFound: language === 'he' ? 'צילום רחוב נטען בהצלחה' : language === 'ar' ? 'تم تحميل الجولة البانورامية بنجاح' : 'Street View panorama loaded successfully',
    headingIndicator: language === 'he' ? 'כיוון מצלמה:' : language === 'ar' ? 'اتجاه الكاميرا:' : 'Camera Heading:',
    pitchIndicator: language === 'he' ? 'זווית גובה:' : language === 'ar' ? 'زاوية الارتفاع:' : 'Pitch Angle:',
    reloadView: language === 'he' ? 'טען מחדש' : language === 'ar' ? 'إعادة التحميل' : 'Reload View'
  };

  // Resilient accessor for streetView library
  const getStreetViewLib = useCallback(async () => {
    if (streetViewLib) return streetViewLib;
    if (typeof window !== 'undefined' && (window as any).google?.maps?.importLibrary) {
      try {
        return await (window as any).google.maps.importLibrary('streetView');
      } catch (e) {
        console.warn("importLibrary('streetView') fallback error:", e);
      }
    }
    if (typeof window !== 'undefined' && (window as any).google?.maps?.StreetViewPanorama) {
      return (window as any).google.maps;
    }
    return null;
  }, [streetViewLib]);

  // Resilient accessor for geocoding library
  const getGeocodingLib = useCallback(async () => {
    if (geocodingLib) return geocodingLib;
    if (typeof window !== 'undefined' && (window as any).google?.maps?.importLibrary) {
      try {
        return await (window as any).google.maps.importLibrary('geocoding');
      } catch (e) {
        console.warn("importLibrary('geocoding') fallback error:", e);
      }
    }
    if (typeof window !== 'undefined' && (window as any).google?.maps?.Geocoder) {
      return (window as any).google.maps;
    }
    return null;
  }, [geocodingLib]);

  // Clean up references and timers whenever drawer is closed
  useEffect(() => {
    if (!isOpen) {
      if (autoTourTimerRef.current) {
        clearInterval(autoTourTimerRef.current);
        autoTourTimerRef.current = null;
      }
      setIsAutoTouring(false);
      panoramaInstanceRef.current = null;
      attachedElementRef.current = null;
      setIsPanoReady(false);
    }
  }, [isOpen]);

  // Global window resize listener to keep panorama layout sharp
  useEffect(() => {
    const handleWindowResize = () => {
      if (panoramaInstanceRef.current && (window as any).google?.maps?.event) {
        (window as any).google.maps.event.trigger(panoramaInstanceRef.current, 'resize');
      }
    };
    window.addEventListener('resize', handleWindowResize);
    return () => window.removeEventListener('resize', handleWindowResize);
  }, []);

  // Initialize or update StreetViewPanorama instance
  const loadStreetViewAtCoords = useCallback(async (lat: number, lng: number, heading = 0, pitch = 0) => {
    if (!panoContainerRef.current) return;
    setErrorMessage(null);
    setIsPanoReady(false);

    const lib: any = await getStreetViewLib();
    if (!lib || !lib.StreetViewPanorama) {
      setErrorMessage(language === 'he' ? 'מנוע סייר הרחובות באתחול...' : language === 'ar' ? 'محرك مستكشف الشوارع قيد التهيئة...' : 'Street View engine is initializing...');
      return;
    }

    try {
      const targetLatLng = { lat, lng };

      // Ensure panorama instance exists and is attached to the ACTIVE container in the DOM
      let pano = panoramaInstanceRef.current;
      const needsNewInstance = !pano || attachedElementRef.current !== panoContainerRef.current;

      if (needsNewInstance && panoContainerRef.current) {
        panoContainerRef.current.innerHTML = '';
        pano = new lib.StreetViewPanorama(panoContainerRef.current, {
          position: targetLatLng,
          pov: { heading, pitch },
          zoom: 1,
          addressControl: false, // Clean UI without external header tags
          linksControl: true,    // Walk arrows along street
          panControl: true,
          enableCloseButton: false,
          fullscreenControl: true,
          motionTracking: true,
          motionTrackingControl: true,
          zoomControl: true,
          clickToGo: true,
          visible: true
        });

        // Track user POV changes
        pano.addListener('pov_changed', () => {
          const pov = pano.getPov();
          if (pov) {
            setCurrentHeading(Math.round(pov.heading || 0));
            setCurrentPitch(Math.round(pov.pitch || 0));
          }
        });

        // Track movement along the street
        pano.addListener('position_changed', () => {
          const pos = pano.getPosition();
          if (pos) {
            const pLat = typeof pos.lat === 'function' ? pos.lat() : pos.lat;
            const pLng = typeof pos.lng === 'function' ? pos.lng() : pos.lng;
            setActiveCoords({ lat: pLat, lng: pLng });
          }
        });

        // Monitor panorama load status
        pano.addListener('status_changed', () => {
          const status = pano.getStatus();
          if (status === 'OK' || status === (lib.StreetViewStatus && lib.StreetViewStatus.OK)) {
            setIsPanoReady(true);
            setErrorMessage(null);
          } else if (status === 'ZERO_RESULTS') {
            setErrorMessage(txt.noStreetView);
            setIsPanoReady(false);
          }
        });

        attachedElementRef.current = panoContainerRef.current;
        panoramaInstanceRef.current = pano;
      }

      // Snap to nearest 360° road camera if available within 250m
      if (lib.StreetViewService) {
        try {
          const svService = new lib.StreetViewService();
          svService.getPanorama(
            {
              location: targetLatLng,
              radius: 250,
              preference: 'nearest'
            },
            (data: any, status: string) => {
              if (status === 'OK' && data && data.location && panoramaInstanceRef.current) {
                const currentPano = panoramaInstanceRef.current;
                if (data.location.pano) {
                  currentPano.setPano(data.location.pano);
                } else if (data.location.latLng) {
                  currentPano.setPosition(data.location.latLng);
                }
                currentPano.setPov({ heading, pitch });
                currentPano.setVisible(true);
                setIsPanoReady(true);
                setErrorMessage(null);
              } else if (status !== 'OK') {
                if (panoramaInstanceRef.current) {
                  panoramaInstanceRef.current.setPosition(targetLatLng);
                }
              }
            }
          );
        } catch (svErr) {
          console.warn("StreetViewService check error:", svErr);
          if (pano) {
            pano.setPosition(targetLatLng);
            pano.setPov({ heading, pitch });
            pano.setVisible(true);
          }
        }
      } else if (pano) {
        pano.setPosition(targetLatLng);
        pano.setPov({ heading, pitch });
        pano.setVisible(true);
      }

      // Trigger resize after animation completes so canvas is not black (0x0)
      const triggerResize = () => {
        if (panoramaInstanceRef.current && (window as any).google?.maps?.event) {
          (window as any).google.maps.event.trigger(panoramaInstanceRef.current, 'resize');
        }
      };

      requestAnimationFrame(triggerResize);
      setTimeout(triggerResize, 150);
      setTimeout(triggerResize, 350);
      setTimeout(triggerResize, 600);

      logAnalyticsEvent('street_view_loaded', { lat, lng });
    } catch (err: any) {
      console.error("Error creating Street View Panorama:", err);
      setErrorMessage(err?.message || "Failed to load Street View panorama");
    }
  }, [getStreetViewLib, language, txt.noStreetView]);

  // Geocode address string to latitude/longitude
  const geocodeAndLoad = useCallback(async (addressQuery: string) => {
    if (!addressQuery || addressQuery.trim().length < 2) return;
    setIsSearching(true);
    setErrorMessage(null);

    const geoLib: any = await getGeocodingLib();
    if (geoLib && geoLib.Geocoder) {
      try {
        const geocoder = new geoLib.Geocoder();
        geocoder.geocode({ address: addressQuery }, (results: any, status: string) => {
          setIsSearching(false);
          if (status === 'OK' && results && results[0] && results[0].geometry) {
            const loc = results[0].geometry.location;
            const newLat = typeof loc.lat === 'function' ? loc.lat() : loc.lat;
            const newLng = typeof loc.lng === 'function' ? loc.lng() : loc.lng;
            setActiveCoords({ lat: newLat, lng: newLng });
            setCurrentLocationName(results[0].formatted_address || addressQuery);
            loadStreetViewAtCoords(newLat, newLng, 0, 0);
          } else {
            setErrorMessage(language === 'he' ? `לא נמצאו תוצאות עבור '${addressQuery}'` : language === 'ar' ? `لم يتم العثور على نتائج لـ '${addressQuery}'` : `Could not find location for '${addressQuery}'`);
          }
        });
        return;
      } catch (e) {
        console.warn("Geocoder error:", e);
      }
    }

    // Direct REST Geocoding Fallback if needed
    try {
      const apiKey = GOOGLE_MAPS_API_KEY;
      if (apiKey) {
        const res = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(addressQuery)}&key=${apiKey}`);
        if (res.ok) {
          const data = await res.json();
          if (data.results && data.results[0]) {
            const loc = data.results[0].geometry.location;
            setActiveCoords({ lat: loc.lat, lng: loc.lng });
            setCurrentLocationName(data.results[0].formatted_address || addressQuery);
            loadStreetViewAtCoords(loc.lat, loc.lng, 0, 0);
            setIsSearching(false);
            return;
          }
        }
      }
    } catch (restErr) {
      console.warn("REST geocode fallback error:", restErr);
    }

    setIsSearching(false);
    setErrorMessage(language === 'he' ? `לא הצלחנו לאתר את הכתובת '${addressQuery}'` : language === 'ar' ? `تعذر تحديد موقع العنوان '${addressQuery}'` : `Could not locate address '${addressQuery}'`);
  }, [getGeocodingLib, language, loadStreetViewAtCoords]);

  // Determine starting point when drawer opens
  useEffect(() => {
    if (!isOpen) return;

    const timer = setTimeout(() => {
      if (initialLocation) {
        if (typeof initialLocation === 'string') {
          setSearchInput(initialLocation);
          geocodeAndLoad(initialLocation);
        } else if (typeof initialLocation.lat === 'number' && typeof initialLocation.lng === 'number') {
          setActiveCoords(initialLocation);
          setCurrentLocationName(`${initialLocation.lat.toFixed(4)}, ${initialLocation.lng.toFixed(4)}`);
          loadStreetViewAtCoords(initialLocation.lat, initialLocation.lng);
        }
      } else if (properties.length > 0 && properties[0]?.address) {
        const firstProp = properties[0];
        setSearchInput(firstProp.address);
        setCurrentLocationName(firstProp.name || firstProp.address);
        geocodeAndLoad(firstProp.address);
      } else {
        // Default: Rothschild Boulevard Tel Aviv
        setActiveCoords({ lat: 32.0634, lng: 34.7725 });
        setCurrentLocationName('Rothschild Blvd, Tel Aviv');
        loadStreetViewAtCoords(32.0634, 34.7725, 45, 5);
      }
    }, 150);

    return () => clearTimeout(timer);
  }, [isOpen, initialLocation, properties, geocodeAndLoad, loadStreetViewAtCoords]);

  // Re-trigger load if streetViewLib finished loading after initial mount
  useEffect(() => {
    if (isOpen && streetViewLib && !panoramaInstanceRef.current && activeCoords.lat) {
      loadStreetViewAtCoords(activeCoords.lat, activeCoords.lng, currentHeading, currentPitch);
    }
  }, [isOpen, streetViewLib, activeCoords, currentHeading, currentPitch, loadStreetViewAtCoords]);

  // Geolocation: Find user current location
  const handleCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert(language === 'he' ? 'שירותי מיקום אינם נתמכים בדפדפן זה' : 'Geolocation is not supported by your browser');
      return;
    }
    setIsSearching(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsSearching(false);
        const { latitude, longitude } = pos.coords;
        setActiveCoords({ lat: latitude, lng: longitude });
        setCurrentLocationName(language === 'he' ? 'מיקומי הנוכחי' : 'My Current Location');
        loadStreetViewAtCoords(latitude, longitude, 0, 0);
      },
      (err) => {
        setIsSearching(false);
        console.warn("Geolocation denied or error:", err);
        setErrorMessage(language === 'he' ? 'לא ניתן לקבל גישה למיקום המכשיר' : 'Unable to access your current location');
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  // Toggle 360° Auto-Tour Mode
  const toggleAutoTour = () => {
    if (isAutoTouring) {
      if (autoTourTimerRef.current) {
        clearInterval(autoTourTimerRef.current);
        autoTourTimerRef.current = null;
      }
      setIsAutoTouring(false);
    } else {
      if (!panoramaInstanceRef.current) return;
      setIsAutoTouring(true);
      autoTourTimerRef.current = setInterval(() => {
        if (!panoramaInstanceRef.current) return;
        const pano = panoramaInstanceRef.current;
        const pov = pano.getPov();
        if (pov) {
          const nextHeading = (pov.heading + 0.6) % 360;
          pano.setPov({ heading: nextHeading, pitch: pov.pitch });
        }
      }, 50);
    }
  };

  const resetPov = () => {
    if (!panoramaInstanceRef.current) return;
    panoramaInstanceRef.current.setPov({ heading: 0, pitch: 0 });
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div key="street-explorer-portal" className="fixed inset-0 z-[120] flex justify-end">
        {/* Backdrop overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/65 backdrop-blur-sm"
        />

        {/* Sliding Drawer Panel */}
        <motion.div
          initial={{ x: isRTL ? '-100%' : '100%' }}
          animate={{ x: 0 }}
          exit={{ x: isRTL ? '-100%' : '100%' }}
          transition={{ type: 'spring', damping: 28, stiffness: 300 }}
          onAnimationComplete={() => {
            // Trigger resize as soon as drawer finishes slide-in
            if (panoramaInstanceRef.current && (window as any).google?.maps?.event) {
              (window as any).google.maps.event.trigger(panoramaInstanceRef.current, 'resize');
            }
          }}
          className={`relative z-10 w-full sm:w-[620px] md:w-[720px] lg:w-[840px] xl:w-[940px] h-full ${
            isLight ? 'bg-[#f6f8f5] text-[#0f1811]' : 'bg-[#0c130d] text-white'
          } flex flex-col shadow-2xl border-l ${
            isLight ? 'border-[#d1dbd2]' : 'border-[#2ecc71]/20'
          }`}
          style={{ direction: isRTL ? 'rtl' : 'ltr' }}
        >
          {/* Top Header - Pure Feature Branding */}
          <div className={`p-4 sm:p-5 flex items-center justify-between border-b ${
            isLight ? 'border-[#d1dbd2] bg-white/80' : 'border-[#3d4a3e]/30 bg-[#111813]/80'
          } backdrop-blur-md sticky top-0 z-20`}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#00c0ef]/10 text-[#00c0ef] flex items-center justify-center shadow-sm">
                <Compass size={22} className="animate-spin-slow" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-black tracking-tight">{txt.title}</h2>
                <p className={`text-xs ${isLight ? 'text-[#4a5a4c]' : 'text-[#869486]'} line-clamp-1`}>
                  {txt.subtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className={`w-9 h-9 rounded-full ${
                  isLight 
                    ? 'bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-black' 
                    : 'bg-[#18231a] hover:bg-[#253628] text-[#869486] hover:text-white'
                } flex items-center justify-center transition-colors cursor-pointer`}
                title={language === 'he' ? 'סגור' : 'Close'}
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Drawer Body - Scrollable Content */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 flex flex-col">
            {/* Search Input Bar */}
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                geocodeAndLoad(searchInput);
              }}
              className="space-y-2 shrink-0"
            >
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <MapPin className={`absolute ${isRTL ? 'right-3.5' : 'left-3.5'} top-1/2 -translate-y-1/2 ${isLight ? 'text-gray-400' : 'text-[#3d4a3e]'}`} size={18} />
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder={txt.searchPlaceholder}
                    className={`w-full ${isRTL ? 'pr-10 pl-9' : 'pl-10 pr-9'} py-3 text-xs sm:text-sm font-semibold rounded-2xl border transition-all ${
                      isLight
                        ? 'bg-white border-[#d1dbd2] text-[#0f1811] placeholder:text-gray-400 focus:border-[#00c0ef] shadow-sm'
                        : 'bg-[#111813] border-[#3d4a3e]/40 text-white placeholder:text-[#5c6e5d] focus:border-[#00c0ef]'
                    } focus:outline-none`}
                  />
                  {searchInput && (
                    <button
                      type="button"
                      onClick={() => setSearchInput('')}
                      className={`absolute ${isRTL ? 'left-3' : 'right-3'} top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1 cursor-pointer`}
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>

                {/* Explore button */}
                <button
                  type="submit"
                  disabled={isSearching || !searchInput.trim()}
                  className="px-4 sm:px-6 py-3 bg-[#00c0ef] hover:bg-[#00a8d3] active:scale-95 disabled:opacity-50 text-white text-xs sm:text-sm font-black rounded-2xl flex items-center gap-2 shadow-lg shadow-[#00c0ef]/20 transition-all cursor-pointer disabled:cursor-not-allowed"
                >
                  {isSearching ? (
                    <RefreshCw size={16} className="animate-spin" />
                  ) : (
                    <Search size={16} />
                  )}
                  <span>{txt.searchBtn}</span>
                </button>

                {/* Current Location button */}
                <button
                  type="button"
                  onClick={handleCurrentLocation}
                  disabled={isSearching}
                  title={txt.currentLocation}
                  className={`p-3 rounded-2xl border transition-all active:scale-95 cursor-pointer ${
                    isLight
                      ? 'bg-white border-[#d1dbd2] text-gray-700 hover:text-[#00c0ef] hover:border-[#00c0ef]'
                      : 'bg-[#111813] border-[#3d4a3e]/40 text-[#869486] hover:text-[#00c0ef] hover:border-[#00c0ef]'
                  }`}
                >
                  <Navigation size={18} />
                </button>
              </div>

              {/* Current Active Location Pill */}
              <div className="flex items-center justify-between text-xs px-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold truncate">
                  <MapPin size={13} className="text-[#00c0ef] shrink-0" />
                  <span className={`truncate ${isLight ? 'text-[#0f1811]' : 'text-white'}`}>
                    {currentLocationName}
                  </span>
                </div>
                <div className={`text-[11px] font-mono shrink-0 ${isLight ? 'text-gray-500' : 'text-[#869486]'}`}>
                  {activeCoords.lat.toFixed(4)}, {activeCoords.lng.toFixed(4)}
                </div>
              </div>
            </form>

            {/* Quick Properties Selector (if user has properties) */}
            {properties.length > 0 && (
              <div className="space-y-1.5 shrink-0">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isLight ? 'text-gray-500' : 'text-[#869486]'}`}>
                  {txt.myProperties} ({properties.length})
                </span>
                <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                  {properties.map((prop) => {
                    const isSelected = currentLocationName.includes(prop.name) || (prop.address && currentLocationName.includes(prop.address));
                    return (
                      <button
                        key={`prop-pano-${prop.id}`}
                        type="button"
                        onClick={() => {
                          const targetAddress = prop.address || prop.name;
                          setSearchInput(targetAddress);
                          setCurrentLocationName(prop.name);
                          geocodeAndLoad(targetAddress);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 flex items-center gap-1.5 border transition-all cursor-pointer active:scale-95 ${
                          isSelected
                            ? 'bg-[#00c0ef] text-white border-[#00c0ef] shadow-md shadow-[#00c0ef]/20'
                            : isLight
                              ? 'bg-white border-[#d1dbd2] text-[#0f1811] hover:border-[#00c0ef]'
                              : 'bg-[#111813] border-[#3d4a3e]/30 text-[#dce5da] hover:border-[#00c0ef]'
                        }`}
                      >
                        <Building size={13} />
                        <span className="truncate max-w-[140px]">{prop.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Street View Panorama Container (Expanded, Dominant Viewport) */}
            <div className="relative rounded-3xl overflow-hidden border border-[#3d4a3e]/40 shadow-2xl bg-black flex-1 min-h-[460px] sm:min-h-[560px] md:min-h-[620px]">
              {/* Interactive Street View Viewport */}
              <div 
                ref={panoContainerRef}
                id="street-view-panorama-viewport"
                className="w-full h-full min-h-[460px] sm:min-h-[560px] md:min-h-[620px] relative bg-neutral-900"
                style={{ width: '100%', height: '100%' }}
              />

              {/* Status overlay if error or missing */}
              {errorMessage && (
                <div className="absolute inset-0 bg-black/85 flex flex-col items-center justify-center p-6 text-center z-10">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center mb-3">
                    <AlertCircle size={26} />
                  </div>
                  <h3 className="text-white text-sm font-bold mb-1">{errorMessage}</h3>
                  <p className="text-[#869486] text-xs max-w-sm mb-4">
                    {language === 'he' 
                      ? 'נסה לבחור כתובת אחרת מרשימת הנכסים שלך או לחפש כתובת רחוב חלופית.' 
                      : language === 'ar'
                        ? 'حاول اختيار عنوان آخر من قائمة عقاراتك أو البحث عن عنوان شارع بديل.'
                        : 'Try selecting another address from your properties or searching for an alternative street address.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      if (properties.length > 0 && properties[0]?.address) {
                        geocodeAndLoad(properties[0].address);
                      } else {
                        setActiveCoords({ lat: 32.0634, lng: 34.7725 });
                        setCurrentLocationName('Rothschild Blvd, Tel Aviv');
                        loadStreetViewAtCoords(32.0634, 34.7725, 45, 5);
                      }
                    }}
                    className="px-4 py-2 bg-[#00c0ef] hover:bg-[#00a8d3] text-white text-xs font-bold rounded-xl active:scale-95 transition-all cursor-pointer"
                  >
                    {txt.reloadView}
                  </button>
                </div>
              )}

              {/* Floating Panorama Toolbar Overlay */}
              <div className="absolute top-3 right-3 flex items-center gap-2 z-10 pointer-events-auto">
                {/* 360° Auto-Tour Mode Button */}
                <button
                  type="button"
                  onClick={toggleAutoTour}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 shadow-lg backdrop-blur-md border transition-all cursor-pointer active:scale-95 ${
                    isAutoTouring
                      ? 'bg-[#00c0ef] text-white border-[#00c0ef] animate-pulse'
                      : 'bg-black/70 hover:bg-black/90 text-white border-white/20'
                  }`}
                  title={isAutoTouring ? txt.stopTour : txt.autoTour}
                >
                  {isAutoTouring ? <Pause size={13} /> : <Play size={13} />}
                  <span>{isAutoTouring ? txt.stopTour : txt.autoTour}</span>
                </button>

                {/* Reset POV */}
                <button
                  type="button"
                  onClick={resetPov}
                  className="p-2 rounded-full bg-black/70 hover:bg-black/90 text-white border border-white/20 shadow-lg backdrop-blur-md transition-all cursor-pointer active:scale-95"
                  title={txt.resetView}
                >
                  <RotateCw size={14} />
                </button>
              </div>

              {/* Bottom Live Telemetry (Heading, Pitch, Live Status) */}
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] font-mono text-white/90 bg-black/70 backdrop-blur-md py-1.5 px-3 rounded-full border border-white/10 pointer-events-none z-10">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <Compass size={12} className="text-[#00c0ef]" />
                    <span>{txt.headingIndicator} {currentHeading}°</span>
                  </span>
                  <span className="hidden sm:inline opacity-60">|</span>
                  <span className="hidden sm:inline">
                    {txt.pitchIndicator} {currentPitch > 0 ? `+${currentPitch}` : currentPitch}°
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] text-[#00c0ef] font-sans font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00c0ef] animate-ping" />
                  <span>360° LIVE</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

export default StreetExplorerDrawer;
