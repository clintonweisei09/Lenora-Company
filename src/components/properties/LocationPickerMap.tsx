import { useEffect, useRef } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  useMap,
  useApiLoadingStatus,
  APILoadingStatus,
} from '@vis.gl/react-google-maps';
import { AlertCircle, Crosshair, Loader2, MapPin, Trash2 } from 'lucide-react';

const NAIROBI_CENTER = { lat: -1.2921, lng: 36.8219 };
const ATTRIBUTION_IDS = ['gmp_mcp_codeassist_v1_aistudio'];

function roundCoord(value: number): number {
  return Math.round(value * 1_000_000) / 1_000_000;
}

function isValidCoord(lat: number | null | undefined, lng: number | null | undefined): boolean {
  return (
    typeof lat === 'number' &&
    typeof lng === 'number' &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    Math.abs(lat) <= 90 &&
    Math.abs(lng) <= 180
  );
}

interface PanControllerProps {
  lat: number | null;
  lng: number | null;
  skipNextPanRef: React.MutableRefObject<boolean>;
  panRequest: number;
}

function PanController({ lat, lng, skipNextPanRef, panRequest }: PanControllerProps) {
  const map = useMap();

  useEffect(() => {
    if (!map || !isValidCoord(lat, lng)) return;
    if (skipNextPanRef.current) {
      skipNextPanRef.current = false;
      return;
    }
    map.panTo({ lat: lat as number, lng: lng as number });
    const currentZoom = map.getZoom();
    if (typeof currentZoom === 'number' && currentZoom < 13) {
      map.setZoom(14);
    }
  }, [map, lat, lng, skipNextPanRef, panRequest]);

  return null;
}

interface PickerInnerProps {
  latitude: number | null;
  longitude: number | null;
  onChange: (lat: number | null, lng: number | null) => void;
}

function PickerInner({ latitude, longitude, onChange }: PickerInnerProps) {
  const status = useApiLoadingStatus();
  const skipNextPanRef = useRef(false);
  const panRequestRef = useRef(0);
  const hasPin = isValidCoord(latitude, longitude);
  const pinPos = hasPin ? { lat: latitude as number, lng: longitude as number } : null;

  const setFromMap = (lat: number, lng: number, skipPan: boolean) => {
    skipNextPanRef.current = skipPan;
    onChange(roundCoord(lat), roundCoord(lng));
  };

  if (status === APILoadingStatus.FAILED || status === APILoadingStatus.AUTH_FAILURE) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-slate-100 dark:bg-navy-900 p-6 text-center">
        <AlertCircle className="h-7 w-7 text-amber-500 mb-2" />
        <p className="text-sm font-medium text-navy-950 dark:text-white">
          Unable to load Google Map picker
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          You can still enter latitude and longitude manually above.
        </p>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full">
      {status === APILoadingStatus.LOADING && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-100/90 dark:bg-navy-900/90 backdrop-blur-sm">
          <Loader2 className="h-6 w-6 animate-spin text-gold-500 mb-1.5" />
          <p className="text-xs font-medium text-slate-600 dark:text-slate-300">Loading map...</p>
        </div>
      )}

      <div className="pointer-events-none absolute top-2.5 left-2.5 z-10 rounded-full bg-white/95 dark:bg-navy-900/95 px-3 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-200 shadow-md border border-slate-200/80 dark:border-navy-700/70 backdrop-blur-sm">
        {hasPin ? 'Click map or drag pin to adjust location' : 'Click anywhere on the map to drop a pin'}
      </div>

      <GoogleMap
        mapId="DEMO_MAP_ID"
        defaultCenter={pinPos || NAIROBI_CENTER}
        defaultZoom={hasPin ? 14 : 11}
        gestureHandling="greedy"
        mapTypeControl
        fullscreenControl={false}
        streetViewControl={false}
        internalUsageAttributionIds={ATTRIBUTION_IDS}
        className="h-full w-full"
        onClick={(ev) => {
          const latLng = ev.detail.latLng;
          if (!latLng) return;
          setFromMap(latLng.lat, latLng.lng, false);
        }}
      >
        <PanController
          lat={latitude}
          lng={longitude}
          skipNextPanRef={skipNextPanRef}
          panRequest={panRequestRef.current}
        />
        {pinPos && (
          <AdvancedMarker
            position={pinPos}
            draggable
            title="Drag to set exact property location"
            onDragEnd={(ev) => {
              const lat = ev.latLng?.lat();
              const lng = ev.latLng?.lng();
              if (typeof lat === 'number' && typeof lng === 'number') {
                setFromMap(lat, lng, true);
              }
            }}
          >
            <div className="relative flex flex-col items-center cursor-grab active:cursor-grabbing">
              <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-gold-500 text-navy-950 shadow-xl">
                <MapPin size={18} strokeWidth={2.4} />
              </div>
              <span className="-mt-1 h-2.5 w-2.5 rotate-45 border-r-2 border-b-2 border-white bg-gold-500" />
            </div>
          </AdvancedMarker>
        )}
      </GoogleMap>
    </div>
  );
}

interface LocationPickerMapProps {
  latitude: number | null | undefined;
  longitude: number | null | undefined;
  onChange: (lat: number | null, lng: number | null) => void;
}

export function LocationPickerMap({ latitude, longitude, onChange }: LocationPickerMapProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const lat = typeof latitude === 'number' && Number.isFinite(latitude) ? latitude : null;
  const lng = typeof longitude === 'number' && Number.isFinite(longitude) ? longitude : null;
  const hasPin = isValidCoord(lat, lng);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
          <MapPin size={14} className="text-gold-500 shrink-0" />
          <span>
            Map Pin Picker{' '}
            {hasPin ? (
              <span className="font-mono text-[11px] text-navy-900 dark:text-gold-400">
                ({lat!.toFixed(5)}, {lng!.toFixed(5)})
              </span>
            ) : (
              <span className="text-slate-400">— no pin set</span>
            )}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {!hasPin && (
            <button
              type="button"
              onClick={() => onChange(NAIROBI_CENTER.lat, NAIROBI_CENTER.lng)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-navy-600 bg-white dark:bg-navy-800 px-2.5 py-1 text-[11px] font-medium text-navy-800 dark:text-slate-200 hover:border-gold-400 hover:text-gold-600 dark:hover:text-gold-400 transition-colors"
            >
              <Crosshair size={12} /> Drop in Nairobi
            </button>
          )}
          {hasPin && (
            <button
              type="button"
              onClick={() => onChange(null, null)}
              className="inline-flex items-center gap-1 rounded-lg border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 px-2.5 py-1 text-[11px] font-medium text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-500/20 transition-colors"
            >
              <Trash2 size={12} /> Clear Pin
            </button>
          )}
        </div>
      </div>

      <div className="h-[280px] w-full overflow-hidden rounded-xl border border-slate-200 dark:border-navy-700 bg-slate-100 dark:bg-navy-900">
        {!apiKey ? (
          <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
            <AlertCircle className="h-7 w-7 text-amber-500 mb-2" />
            <p className="text-sm font-medium text-navy-950 dark:text-white">
              Google Maps API key missing
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Set <code className="rounded bg-black/5 dark:bg-white/10 px-1 py-0.5">VITE_GOOGLE_MAPS_API_KEY</code> to pick coordinates visually.
            </p>
          </div>
        ) : (
          <APIProvider apiKey={apiKey} libraries={['marker']} language="en" region="KE">
            <PickerInner latitude={lat} longitude={lng} onChange={onChange} />
          </APIProvider>
        )}
      </div>
    </div>
  );
}
