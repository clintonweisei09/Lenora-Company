import { useEffect } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  useMap,
  useApiLoadingStatus,
  APILoadingStatus,
} from '@vis.gl/react-google-maps';
import { AlertCircle, Loader2, MapPin, Navigation } from 'lucide-react';
import { cn } from '@/lib/utils';

const ATTRIBUTION_IDS = ['gmp_mcp_codeassist_v1_aistudio'];

interface RecenterProps {
  lat: number;
  lng: number;
}

function RecenterOnProperty({ lat, lng }: RecenterProps) {
  const map = useMap();

  useEffect(() => {
    if (!map) return;
    map.panTo({ lat, lng });
    map.setZoom(15);
  }, [map, lat, lng]);

  return null;
}

interface InnerProps {
  latitude: number;
  longitude: number;
  title: string;
  location?: string;
}

function LocationMapInner({ latitude, longitude, title, location }: InnerProps) {
  const status = useApiLoadingStatus();

  if (status === APILoadingStatus.FAILED || status === APILoadingStatus.AUTH_FAILURE) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-slate-100 dark:bg-navy-900 p-6 text-center">
        <AlertCircle className="h-9 w-9 text-amber-500 mb-2.5" />
        <p className="font-semibold text-navy-950 dark:text-white">
          Unable to load the interactive map
        </p>
        <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
          Use the Google Maps link below to view directions to {location || title}.
        </p>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full">
      {status === APILoadingStatus.LOADING && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-100/90 dark:bg-navy-900/90 backdrop-blur-sm">
          <Loader2 className="h-7 w-7 animate-spin text-gold-500 mb-2" />
          <p className="text-xs font-medium text-slate-600 dark:text-slate-300">Loading map...</p>
        </div>
      )}

      {/* Subtle floating property label */}
      <div className="pointer-events-none absolute top-3 left-3 z-10 max-w-[85%] rounded-full bg-white/95 dark:bg-navy-900/95 px-3.5 py-1.5 shadow-md border border-slate-200/80 dark:border-navy-700/70 backdrop-blur-sm flex items-center gap-2">
        <MapPin size={14} className="shrink-0 text-gold-500" />
        <span className="truncate text-xs font-semibold text-navy-950 dark:text-white">
          {location || title}
        </span>
      </div>

      <GoogleMap
        mapId="DEMO_MAP_ID"
        defaultCenter={{ lat: latitude, lng: longitude }}
        defaultZoom={15}
        gestureHandling="cooperative"
        mapTypeControl
        fullscreenControl
        streetViewControl={false}
        internalUsageAttributionIds={ATTRIBUTION_IDS}
        className="h-full w-full"
      >
        <RecenterOnProperty lat={latitude} lng={longitude} />
        <AdvancedMarker position={{ lat: latitude, lng: longitude }} title={title}>
          <div className="relative flex flex-col items-center">
            <div className="flex items-center gap-1.5 rounded-full border-2 border-white bg-navy-950 px-3 py-1.5 text-xs font-bold text-white shadow-xl whitespace-nowrap">
              <MapPin size={13} className="text-gold-400 shrink-0" />
              <span className="max-w-[180px] truncate">{title}</span>
            </div>
            <span className="-mt-1 h-2.5 w-2.5 rotate-45 border-r-2 border-b-2 border-white bg-navy-950" />
          </div>
        </AdvancedMarker>
      </GoogleMap>
    </div>
  );
}

interface PropertyLocationMapProps {
  latitude: number;
  longitude: number;
  title: string;
  location?: string;
  className?: string;
}

export function PropertyLocationMap({
  latitude,
  longitude,
  title,
  location,
  className,
}: PropertyLocationMapProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;

  return (
    <div>
      <div
        className={cn(
          'mt-8 overflow-hidden rounded-2xl border border-slate-200 dark:border-navy-700/50 bg-slate-100 dark:bg-navy-900 shadow-sm h-[380px] sm:h-[420px] w-full',
          className
        )}
      >
        {!apiKey ? (
          <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
            <MapPin className="h-9 w-9 text-gold-500 mb-2.5" />
            <p className="font-semibold text-navy-950 dark:text-white">{location || title}</p>
            <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
              Interactive map unavailable without a Google Maps API key. Open in Google Maps below.
            </p>
          </div>
        ) : (
          <APIProvider apiKey={apiKey} libraries={['marker']} language="en" region="KE">
            <LocationMapInner
              latitude={latitude}
              longitude={longitude}
              title={title}
              location={location}
            />
          </APIProvider>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4">
        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-sm font-medium text-gold-500 hover:text-gold-400 transition-colors"
        >
          <MapPin size={16} /> Open in Google Maps
        </a>
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-gold-500 transition-colors"
        >
          <Navigation size={15} /> Get Directions
        </a>
      </div>
    </div>
  );
}
