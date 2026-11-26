import React, { useState, useEffect } from 'react';
import { useMap, useMapsLibrary, AdvancedMarker, Pin, useAdvancedMarkerRef } from '@vis.gl/react-google-maps';
import { AlertCircle, Navigation2 } from 'lucide-react';
import { Property } from '../types';

const buildTimeMapsKey =
  (typeof import.meta !== 'undefined' && import.meta.env
    ? import.meta.env.VITE_GOOGLE_MAPS_PLATFORM_KEY || import.meta.env.VITE_GOOGLE_MAPS_API_KEY
    : '') || '';

const runtimeInjectedMapsKey =
  (typeof window !== 'undefined' &&
    (window as any).__KEYCOLLECT_RUNTIME_CONFIG__?.GOOGLE_MAPS_API_KEY) ||
  '';

export const GOOGLE_MAPS_API_KEY = (buildTimeMapsKey || runtimeInjectedMapsKey).trim();
export const hasValidMapsKey = (
  Boolean(GOOGLE_MAPS_API_KEY) && 
  GOOGLE_MAPS_API_KEY !== 'YOUR_API_KEY' && 
  GOOGLE_MAPS_API_KEY !== 'undefined' && 
  GOOGLE_MAPS_API_KEY !== 'null' &&
  GOOGLE_MAPS_API_KEY.length > 20
);

export const PROPERTY_COLORS = [
  '#2ecc71', // Emerald
  '#3498db', // Blue
  '#9b59b6', // Amethyst
  '#e67e22', // Carrot
  '#e74c3c', // Alizarin
  '#1abc9c', // Turquoise
  '#f1c40f', // Sun Flower
  '#34495e', // Wet Asphalt
  '#ff4757', // Watermelon
  '#2f3542'  // Prestige Blue
];

export function MapSetupSplash() {
  return (
    <div className="flex flex-col items-center justify-center h-full bg-[#1a211b] rounded-2xl p-8 text-center border border-[#3d4a3e]/30">
      <div className="w-16 h-16 bg-[#2ecc71]/10 rounded-2xl flex items-center justify-center text-[#2ecc71] mb-6">
        <Navigation2 size={32} />
      </div>
      <h2 className="text-xl font-bold text-white mb-4">Google Maps Key Required</h2>
      <p className="text-[#869486] text-sm mb-6 max-w-xs leading-relaxed">
        To see your properties on a real map, please add your Google Maps Platform API key in AI Studio Secrets.
      </p>
      <div className="text-left bg-[#0e150f] p-4 rounded-xl border border-[#3d4a3e]/20 w-full text-xs space-y-3">
        <p className="text-white font-bold flex items-center gap-2">
          <span className="w-5 h-5 bg-[#2ecc71] text-[#005027] rounded-full flex items-center justify-center text-[10px]">1</span>
          Go to Settings (⚙️) → Secrets
        </p>
        <p className="text-white font-bold flex items-center gap-2">
          <span className="w-5 h-5 bg-[#2ecc71] text-[#005027] rounded-full flex items-center justify-center text-[10px]">2</span>
          Add VITE_GOOGLE_MAPS_PLATFORM_KEY
        </p>
        <div className="mt-4 p-3 bg-white/5 rounded-lg border border-white/10">
          <p className="text-[10px] text-[#869486] leading-relaxed">
            <span className="text-[#2ecc71] font-bold">Important:</span> Ensure <span className="text-white font-semibold">Geocoding API</span> and <span className="text-white font-semibold">Maps JavaScript API</span> are enabled in your Google Cloud Console.
          </p>
        </div>
        
        <div className="mt-6 pt-6 border-t border-[#3d4a3e]/30 text-left">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Troubleshooting "Denied" Errors:</h3>
          <ul className="text-[10px] text-[#869486] space-y-2 list-disc pl-4">
            <li>Check <strong>API Restrictions</strong> on your key in Google Cloud. It must allow the "Geocoding API".</li>
            <li>Ensure <strong>Billing</strong> is linked to your Google Cloud project.</li>
            <li>Verify the key has no <strong>Website/Referrer</strong> restrictions that block this preview URL.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export interface PropertyMarkerProps {
  key?: string | number | null;
  property: Property;
  position: google.maps.LatLngLiteral;
  pinColor: string;
}

export function PropertyMarker({ property, position, pinColor }: PropertyMarkerProps) {
  const [markerRef] = useAdvancedMarkerRef();
  const [hovered, setHovered] = useState(false);

  return (
    <AdvancedMarker
      ref={markerRef}
      position={position}
      title={property.name}
      onClick={() => {
        const el = document.getElementById(`property-${property.id}`);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        if (typeof (window as any).__highlightPropertyInList === 'function') {
          (window as any).__highlightPropertyInList(property.id);
        }
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="relative flex flex-col items-center">
        <div 
          className={`font-black px-3 py-1.5 rounded-lg text-[9px] mb-1.5 shadow-lg whitespace-nowrap bg-white text-[#005027] transition-all transform ${hovered ? 'scale-110 -translate-y-1' : 'scale-100'}`}
        >
          {property.name}
        </div>
        <Pin background={pinColor} borderColor="#1a211b" glyphColor="#005027" />
      </div>
    </AdvancedMarker>
  );
}

export function PropertyMarkers({ properties }: { properties: Property[] }) {
  const map = useMap();
  const geocodingLib = useMapsLibrary('geocoding');
  const [markers, setMarkers] = useState<Record<string, google.maps.LatLngLiteral>>({});
  const [geocodingError, setGeocodingError] = useState<string | null>(null);

  // Geocode addresses
  useEffect(() => {
    if (!geocodingLib || !properties.length) return;

    let isMounted = true;
    
    // Geocode addresses
    const updateMarkers = async () => {
      if (!geocodingLib || !properties.length) return;
      
      const newlyGeocoded: Record<string, google.maps.LatLngLiteral> = {};
      let changed = false;
      
      if (!geocodingLib || !geocodingLib.Geocoder) return;
      const geocoder = new geocodingLib.Geocoder();

      for (const prop of properties) {
        if (!isMounted) return;
        // Check both current markers and newlyGeocoded in this loop
        if (markers[prop.id] || newlyGeocoded[prop.id]) continue;

        // 1. Direct coordinate support if property already contains coordinates
        if ((prop as any).coordinates?.lat && (prop as any).coordinates?.lng) {
          newlyGeocoded[prop.id] = {
            lat: Number((prop as any).coordinates.lat),
            lng: Number((prop as any).coordinates.lng)
          };
          changed = true;
          continue;
        }

        if (!prop.address || typeof prop.address !== 'string' || !prop.address.trim()) continue;

        try {
          const response = await new Promise<{ results: google.maps.GeocoderResult[] }>((resolve, reject) => {
            geocoder.geocode({ address: prop.address }, (results, status) => {
              if (status === 'OK' && results?.[0]) resolve({ results });
              else reject(status);
            });
          });

          if (!isMounted) return;
          const location = response.results[0].geometry.location.toJSON();
          newlyGeocoded[prop.id] = location;
          changed = true;
          setGeocodingError(null);
        } catch (e) {
          if (!isMounted) return;
          if (e === 'REQUEST_DENIED') {
            setGeocodingError('Geocoding API not enabled');
            return; // Stop processing if API is denied
          }
          console.warn(`Geocoding status for ${prop.address}:`, e);
          
          // Graceful fallback for demo or unindexed addresses
          const addrLower = (prop.address || '').toLowerCase();
          if (addrLower.includes('athens') || addrLower.includes('spetson') || addrLower.includes('greece')) {
            newlyGeocoded[prop.id] = { lat: 37.9975, lng: 23.7383 };
            changed = true;
          } else if (addrLower.includes('tel aviv') || addrLower.includes('תל אביב')) {
            newlyGeocoded[prop.id] = { lat: 32.0853, lng: 34.7818 };
            changed = true;
          } else if (addrLower.includes('jerusalem') || addrLower.includes('ירושלים')) {
            newlyGeocoded[prop.id] = { lat: 31.7683, lng: 35.2137 };
            changed = true;
          }
        }
      }

      if (changed && isMounted) {
        setMarkers(prev => ({ ...prev, ...newlyGeocoded }));
      }
    };

    updateMarkers().catch(err => {
      if (isMounted) console.error("Error updating markers:", err);
    });

    return () => {
      isMounted = false;
    };
  }, [geocodingLib, properties]);

  // Fit bounds whenever markers change
  useEffect(() => {
    if (!map || Object.keys(markers).length === 0) return;
    if (typeof google === 'undefined' || !google.maps || !google.maps.LatLngBounds) return;

    try {
      const bounds = new google.maps.LatLngBounds();
      const markerList = (Object.values(markers) as google.maps.LatLngLiteral[]).filter(pos => 
        pos && typeof pos.lat === 'number' && typeof pos.lng === 'number'
      );
      
      if (markerList.length === 0) return;
      
      markerList.forEach(pos => bounds.extend(pos));

      if (properties.length === 1 && markerList[0]) {
        map.setCenter(markerList[0]);
        map.setZoom(14);
      } else if (markerList.length > 1) {
        map.fitBounds(bounds, 50);
      }
    } catch (e) {
      console.error("Error extending bounds:", e);
    }
  }, [map, markers, properties.length]);

  return (
    <>
      {geocodingError && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 bg-red-500/90 text-white px-4 py-2 rounded-full text-[10px] font-bold shadow-xl backdrop-blur-md flex items-center gap-2 border border-white/20">
          <AlertCircle size={14} />
          <span>{geocodingError}: Check API Restrictions in Cloud Console</span>
        </div>
      )}
      {properties.map((prop: Property, index: number) => {
        const position: google.maps.LatLngLiteral | undefined = markers[prop.id];
        if (!position) return null;

        // Use color based on status
        const pinColor = prop.status === 'ready' 
          ? '#2ecc71' 
          : prop.status === 'work' 
            ? '#ffb961' 
            : '#9b59b6'; // Planning uses Amethyst instead of plain grey

        return (
          <PropertyMarker 
            key={`prop-marker-${prop.id}-${index}`} 
            property={prop} 
            position={position} 
            pinColor={pinColor} 
          />
        );
      })}
    </>
  );
}

export const PropertyMap = PropertyMarkers;

export function PreviewMap({ address, pinColor = '#2ecc71' }: { address: string, pinColor?: string }) {
  const map = useMap();
  const geocodingLib = useMapsLibrary('geocoding');
  const [location, setLocation] = useState<google.maps.LatLngLiteral | null>(null);

  useEffect(() => {
    if (!geocodingLib || !address || address.length < 3) return;

    let isMounted = true;
    const geocoder = new geocodingLib.Geocoder();
    const timeoutId = setTimeout(() => {
      try {
        geocoder.geocode({ address }, (results, status) => {
          if (!isMounted) return;
          if (status === 'OK' && results?.[0]) {
            const pos = results[0].geometry.location.toJSON();
            setLocation(pos);
            if (map) {
              map.setCenter(pos);
              map.setZoom(15);
            }
          }
        });
      } catch (err) {
        console.error("Preview geocoding error:", err);
      }
    }, 1000); // Debounce

    return () => {
      isMounted = false;
      clearTimeout(timeoutId);
    };
  }, [geocodingLib, address, map]);

  return location ? (
    <AdvancedMarker position={location}>
      <Pin background={pinColor} borderColor="#1a211b" glyphColor="#005027" />
    </AdvancedMarker>
  ) : null;
}
