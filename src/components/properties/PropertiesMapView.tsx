import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  InfoWindow,
  useMap,
  useMapsLibrary,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  APILoadingStatus,
} from '@vis.gl/react-google-maps';
import {
  Bed,
  Bath,
  Maximize,
  Car,
  Landmark,
  MapPin,
  ArrowUpRight,
  Crosshair,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import type { Property, PropertyListingType } from '@/types';
import { formatPrice, getEffectiveListingType, cn } from '@/lib/utils';
import {
  LISTING_TYPE_LABELS,
  PROPERTY_STATUS_LABELS,
  PROPERTY_STATUS_STYLES,
} from './PropertyCard';

const NAIROBI_CENTER = { lat: -1.2921, lng: 36.8219 };
const ATTRIBUTION_IDS = ['gmp_mcp_codeassist_v1_aistudio'];

const PIN_CATEGORY_STYLES: Record<
  PropertyListingType,
  { bg: string; activeBg: string; dot: string; label: string }
> = {
  buy: {
    bg: 'bg-navy-950 text-white border-white/90',
    activeBg: 'bg-gold-400 text-navy-950 border-navy-950',
    dot: 'bg-navy-950',
    label: 'Buy',
  },
  rent: {
    bg: 'bg-sky-600 text-white border-white/90',
    activeBg: 'bg-gold-400 text-navy-950 border-sky-900',
    dot: 'bg-sky-600',
    label: 'Rent',
  },
  land: {
    bg: 'bg-emerald-600 text-white border-white/90',
    activeBg: 'bg-gold-400 text-navy-950 border-emerald-900',
    dot: 'bg-emerald-600',
    label: 'Lands & Plots',
  },
};

function hasValidCoords(p: Property): p is Property & { latitude: number; longitude: number } {
  return (
    typeof p.latitude === 'number' &&
    typeof p.longitude === 'number' &&
    Number.isFinite(p.latitude) &&
    Number.isFinite(p.longitude) &&
    Math.abs(p.latitude) <= 90 &&
    Math.abs(p.longitude) <= 180
  );
}

interface BoundsControllerProps {
  points: Array<{ id: string; lat: number; lng: number }>;
  selectedId: string | null;
  fitTrigger: number;
}

function BoundsController({ points, selectedId, fitTrigger }: BoundsControllerProps) {
  const map = useMap();
  const coreLib = useMapsLibrary('core');
  const lastFitKeyRef = useRef<string | null>(null);

  const boundsKey = useMemo(
    () => points.map((pt) => `${pt.id}:${pt.lat.toFixed(5)},${pt.lng.toFixed(5)}`).join('|') + `#${fitTrigger}`,
    [points, fitTrigger]
  );

  // Auto-fit map viewport whenever the filtered coordinate set changes or user clicks Fit All
  useEffect(() => {
    if (!map || !coreLib || points.length === 0) return;
    if (lastFitKeyRef.current === boundsKey) return;
    lastFitKeyRef.current = boundsKey;

    if (points.length === 1) {
      map.panTo({ lat: points[0].lat, lng: points[0].lng });
      map.setZoom(15);
      return;
    }

    const bounds = new coreLib.LatLngBounds();
    points.forEach((pt) => bounds.extend({ lat: pt.lat, lng: pt.lng }));
    map.fitBounds(bounds, { top: 64, right: 48, bottom: 48, left: 48 });
  }, [map, coreLib, boundsKey, points]);

  // Gently pan to the selected property when chosen from the sidebar
  useEffect(() => {
    if (!map || !selectedId) return;
    const match = points.find((pt) => pt.id === selectedId);
    if (!match) return;
    map.panTo({ lat: match.lat, lng: match.lng });
  }, [map, selectedId, points]);

  return null;
}

interface PropertyMarkerPinProps {
  property: Property & { latitude: number; longitude: number };
  isSelected: boolean;
  isHovered: boolean;
  onSelect: (id: string) => void;
  onClose: () => void;
}

function PropertyMarkerPin({
  property,
  isSelected,
  isHovered,
  onSelect,
  onClose,
}: PropertyMarkerPinProps) {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const listingType = getEffectiveListingType(property);
  const style = PIN_CATEGORY_STYLES[listingType];
  const highlighted = isSelected || isHovered;
  const showHomeSpecs =
    listingType !== 'land' &&
    (property.bedrooms != null || property.bathrooms != null || property.garages != null);

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: property.latitude, lng: property.longitude }}
        title={property.title}
        zIndex={isSelected ? 50 : isHovered ? 40 : 10}
        onClick={() => onSelect(property.id)}
      >
        <div
          className={cn(
            'group relative cursor-pointer select-none rounded-full border-2 px-2.5 py-1 text-[11px] font-bold shadow-lg transition-transform duration-150 whitespace-nowrap',
            highlighted ? style.activeBg : style.bg,
            highlighted ? 'scale-110 shadow-xl' : 'hover:scale-105'
          )}
        >
          {formatPrice(property.price, property.rent_period)}
          <span
            className={cn(
              'absolute left-1/2 -bottom-1.5 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-r-2 border-b-2',
              highlighted ? style.activeBg : style.bg
            )}
          />
        </div>
      </AdvancedMarker>

      {isSelected && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={300}
          onCloseClick={onClose}
        >
          <div className="w-[260px] text-slate-800">
            <Link to={`/properties/${property.slug}`} className="block group">
              {property.cover_image && (
                <div className="relative h-32 w-full overflow-hidden rounded-lg mb-2.5 bg-slate-100">
                  <img
                    src={property.cover_image}
                    alt={property.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute top-2 left-2 flex gap-1">
                    <span
                      className={cn(
                        'rounded-full px-2 py-0.5 text-[10px] font-semibold',
                        PROPERTY_STATUS_STYLES[property.status] || PROPERTY_STATUS_STYLES['for-sale']
                      )}
                    >
                      {PROPERTY_STATUS_LABELS[property.status] || property.status}
                    </span>
                    <span className="rounded-full bg-navy-950/80 px-2 py-0.5 text-[10px] font-medium text-white">
                      {LISTING_TYPE_LABELS[listingType]}
                    </span>
                  </div>
                </div>
              )}
              <p className="text-base font-bold text-navy-950 leading-tight">
                {formatPrice(property.price, property.rent_period)}
              </p>
              <h4 className="mt-0.5 text-sm font-semibold text-slate-900 group-hover:text-gold-600 line-clamp-1">
                {property.title}
              </h4>
            </Link>

            {property.location && (
              <p className="mt-1 flex items-center gap-1 text-xs text-slate-500 line-clamp-1">
                <MapPin size={12} className="shrink-0 text-gold-500" />
                {property.location}
              </p>
            )}

            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-600 border-t border-slate-100 pt-2">
              {showHomeSpecs && property.bedrooms != null && (
                <span className="flex items-center gap-1">
                  <Bed size={12} className="text-gold-500" /> {property.bedrooms}
                </span>
              )}
              {showHomeSpecs && property.bathrooms != null && (
                <span className="flex items-center gap-1">
                  <Bath size={12} className="text-gold-500" /> {property.bathrooms}
                </span>
              )}
              {property.area_sqm != null && property.area_sqm > 0 && (
                <span className="flex items-center gap-1">
                  <Maximize size={11} className="text-gold-500" /> {property.area_sqm.toLocaleString()} m²
                </span>
              )}
              {showHomeSpecs && property.garages != null && property.garages > 0 && (
                <span className="flex items-center gap-1">
                  <Car size={12} className="text-gold-500" /> {property.garages}
                </span>
              )}
              {property.plot_size && (
                <span className="flex items-center gap-1">
                  <Landmark size={11} className="text-gold-500" /> {property.plot_size}
                </span>
              )}
            </div>

            <div className="mt-2.5 flex items-center gap-2 pt-1">
              <Link
                to={`/properties/${property.slug}`}
                className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-navy-950 px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-800 transition-colors"
              >
                View Details <ArrowUpRight size={12} />
              </Link>
              <Link
                to={`/quote?${new URLSearchParams({
                  type: 'Property Viewing Request',
                  subject: property.title,
                  location: property.location || '',
                }).toString()}`}
                className="inline-flex items-center justify-center rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Enquire
              </Link>
            </div>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

interface MapInnerProps {
  pinnedProperties: Array<Property & { latitude: number; longitude: number }>;
  selectedId: string | null;
  hoveredId: string | null;
  onSelect: (id: string | null) => void;
  totalCount: number;
}

function MapInner({ pinnedProperties, selectedId, hoveredId, onSelect, totalCount }: MapInnerProps) {
  const status = useApiLoadingStatus();
  const [fitTrigger, setFitTrigger] = useState(0);

  const points = useMemo(
    () =>
      pinnedProperties.map((p) => ({
        id: p.id,
        lat: p.latitude,
        lng: p.longitude,
      })),
    [pinnedProperties]
  );

  const handleSelect = useCallback((id: string) => onSelect(id), [onSelect]);
  const handleClose = useCallback(() => onSelect(null), [onSelect]);

  if (status === APILoadingStatus.FAILED || status === APILoadingStatus.AUTH_FAILURE) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-slate-100 dark:bg-navy-900 p-8 text-center">
        <AlertCircle className="h-10 w-10 text-amber-500 mb-3" />
        <p className="font-semibold text-navy-950 dark:text-white">
          Unable to load the interactive map
        </p>
        <p className="mt-1.5 max-w-sm text-sm text-slate-500 dark:text-slate-400">
          Please check your network connection or Google Maps API configuration, or switch to Grid view to continue browsing.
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

      {/* Legend & Fit-All Overlay */}
      <div className="absolute top-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto flex flex-wrap items-center gap-3 rounded-full bg-white/95 dark:bg-navy-900/95 px-3.5 py-1.5 text-[11px] font-medium text-slate-700 dark:text-slate-200 shadow-md border border-slate-200/80 dark:border-navy-700/70 backdrop-blur-sm">
          {(['buy', 'rent', 'land'] as PropertyListingType[]).map((cat) => (
            <span key={cat} className="inline-flex items-center gap-1.5">
              <span className={cn('h-2.5 w-2.5 rounded-full', PIN_CATEGORY_STYLES[cat].dot)} />
              {PIN_CATEGORY_STYLES[cat].label}
            </span>
          ))}
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <span className="rounded-full bg-white/95 dark:bg-navy-900/95 px-3 py-1.5 text-[11px] font-semibold text-navy-900 dark:text-slate-100 shadow-md border border-slate-200/80 dark:border-navy-700/70 backdrop-blur-sm">
            {pinnedProperties.length} of {totalCount} pinned
          </span>
          {pinnedProperties.length > 0 && (
            <button
              type="button"
              onClick={() => {
                onSelect(null);
                setFitTrigger((n) => n + 1);
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/95 dark:bg-navy-900/95 px-3 py-1.5 text-[11px] font-semibold text-navy-900 dark:text-slate-100 shadow-md border border-slate-200/80 dark:border-navy-700/70 hover:bg-gold-50 dark:hover:bg-navy-800 transition-colors backdrop-blur-sm"
              title="Zoom to fit all matching listings"
            >
              <Crosshair size={13} className="text-gold-600 dark:text-gold-400" />
              Fit All
            </button>
          )}
        </div>
      </div>

      {pinnedProperties.length === 0 && (
        <div className="pointer-events-none absolute inset-x-4 bottom-4 z-10 flex justify-center">
          <div className="rounded-xl bg-white/95 dark:bg-navy-900/95 border border-slate-200 dark:border-navy-700 px-4 py-2.5 text-xs text-slate-600 dark:text-slate-300 shadow-lg backdrop-blur-sm">
            None of the matching listings have map coordinates yet. Add latitude &amp; longitude in Admin → Properties to pin them.
          </div>
        </div>
      )}

      <GoogleMap
        mapId="DEMO_MAP_ID"
        defaultCenter={NAIROBI_CENTER}
        defaultZoom={11}
        gestureHandling="greedy"
        mapTypeControl
        fullscreenControl
        streetViewControl={false}
        internalUsageAttributionIds={ATTRIBUTION_IDS}
        className="h-full w-full"
        onClick={() => onSelect(null)}
      >
        <BoundsController points={points} selectedId={selectedId} fitTrigger={fitTrigger} />
        {pinnedProperties.map((prop) => (
          <PropertyMarkerPin
            key={prop.id}
            property={prop}
            isSelected={selectedId === prop.id}
            isHovered={hoveredId === prop.id}
            onSelect={handleSelect}
            onClose={handleClose}
          />
        ))}
      </GoogleMap>
    </div>
  );
}

interface PropertiesMapViewProps {
  properties: Property[];
  mode: 'map' | 'split';
}

export function PropertiesMapView({ properties, mode }: PropertiesMapViewProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const pinnedProperties = useMemo(() => properties.filter(hasValidCoords), [properties]);

  // Clear selection if the selected property gets filtered out
  useEffect(() => {
    if (selectedId && !pinnedProperties.some((p) => p.id === selectedId)) {
      setSelectedId(null);
    }
  }, [pinnedProperties, selectedId]);

  if (!apiKey) {
    return (
      <div className="rounded-2xl border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-950/20 p-8 text-center">
        <AlertCircle className="mx-auto h-9 w-9 text-amber-500 mb-3" />
        <p className="font-semibold text-navy-950 dark:text-white">
          Google Maps is not configured yet
        </p>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
          Set <code className="rounded bg-black/5 dark:bg-white/10 px-1.5 py-0.5 text-xs">VITE_GOOGLE_MAPS_API_KEY</code> to display interactive property pins.
        </p>
      </div>
    );
  }

  return (
    <APIProvider apiKey={apiKey} libraries={['marker']} language="en" region="KE">
      {mode === 'map' ? (
        <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-navy-700/60 bg-slate-100 dark:bg-navy-900 shadow-sm h-[420px] sm:h-[540px] lg:h-[640px] w-full">
          <MapInner
            pinnedProperties={pinnedProperties}
            selectedId={selectedId}
            hoveredId={hoveredId}
            onSelect={setSelectedId}
            totalCount={properties.length}
          />
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-12 items-start">
          {/* Synced property list sidebar */}
          <div className="lg:col-span-5 space-y-3 max-h-[420px] lg:max-h-[640px] overflow-y-auto pr-1 min-w-0">
            {properties.map((prop) => {
              const listingType = getEffectiveListingType(prop);
              const pinned = hasValidCoords(prop);
              const isSelected = selectedId === prop.id;
              const showHomeSpecs =
                listingType !== 'land' &&
                (prop.bedrooms != null || prop.bathrooms != null || prop.garages != null);

              return (
                <div
                  key={prop.id}
                  onMouseEnter={() => pinned && setHoveredId(prop.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => pinned && setSelectedId(prop.id)}
                  className={cn(
                    'flex gap-3.5 rounded-xl border bg-white dark:bg-navy-800 p-3 transition-all',
                    pinned ? 'cursor-pointer' : 'cursor-default',
                    isSelected
                      ? 'border-gold-400 ring-2 ring-gold-400/30 shadow-md'
                      : 'border-slate-200 dark:border-navy-700/50 hover:border-gold-300 dark:hover:border-gold-500/40 shadow-sm'
                  )}
                >
                  <Link
                    to={`/properties/${prop.slug}`}
                    onClick={(e) => e.stopPropagation()}
                    className="relative aspect-[16/10] w-28 sm:w-36 shrink-0 self-center overflow-hidden rounded-lg bg-slate-100 dark:bg-navy-900"
                  >
                    {prop.cover_image ? (
                      <img
                        src={prop.cover_image}
                        alt={prop.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-slate-400">
                        <Landmark size={20} />
                      </div>
                    )}
                    <span className="absolute top-1.5 left-1.5 rounded bg-navy-950/80 px-1.5 py-0.5 text-[10px] font-medium text-white">
                      {LISTING_TYPE_LABELS[listingType]}
                    </span>
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-display text-base font-bold text-navy-950 dark:text-white leading-tight">
                        {formatPrice(prop.price, prop.rent_period)}
                      </p>
                      <span
                        className={cn(
                          'shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold',
                          PROPERTY_STATUS_STYLES[prop.status] || PROPERTY_STATUS_STYLES['for-sale']
                        )}
                      >
                        {PROPERTY_STATUS_LABELS[prop.status] || prop.status}
                      </span>
                    </div>

                    <Link
                      to={`/properties/${prop.slug}`}
                      onClick={(e) => e.stopPropagation()}
                      className="mt-0.5 text-sm font-semibold text-navy-900 dark:text-slate-100 hover:text-gold-500 line-clamp-1"
                    >
                      {prop.title}
                    </Link>

                    <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                      <MapPin size={12} className="shrink-0 text-gold-500" />
                      {prop.location || 'Location pending'}
                    </p>

                    <div className="mt-auto pt-2 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-slate-600 dark:text-slate-300">
                        {showHomeSpecs && prop.bedrooms != null && (
                          <span className="flex items-center gap-1">
                            <Bed size={12} className="text-gold-500" /> {prop.bedrooms}
                          </span>
                        )}
                        {showHomeSpecs && prop.bathrooms != null && (
                          <span className="flex items-center gap-1">
                            <Bath size={12} className="text-gold-500" /> {prop.bathrooms}
                          </span>
                        )}
                        {prop.area_sqm != null && prop.area_sqm > 0 && (
                          <span className="flex items-center gap-1">
                            <Maximize size={11} className="text-gold-500" /> {prop.area_sqm.toLocaleString()} m²
                          </span>
                        )}
                        {prop.plot_size && (
                          <span className="flex items-center gap-1">
                            <Landmark size={11} className="text-gold-500" /> {prop.plot_size}
                          </span>
                        )}
                      </div>

                      {!pinned ? (
                        <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400">
                          No map pin
                        </span>
                      ) : (
                        <Link
                          to={`/properties/${prop.slug}`}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-gold-600 dark:text-gold-400 hover:underline"
                        >
                          Details <ArrowUpRight size={12} />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Sticky interactive Google Map */}
          <div className="lg:col-span-7 lg:sticky lg:top-24 overflow-hidden rounded-2xl border border-slate-200 dark:border-navy-700/60 bg-slate-100 dark:bg-navy-900 shadow-sm h-[380px] sm:h-[480px] lg:h-[640px] w-full min-w-0">
            <MapInner
              pinnedProperties={pinnedProperties}
              selectedId={selectedId}
              hoveredId={hoveredId}
              onSelect={setSelectedId}
              totalCount={properties.length}
            />
          </div>
        </div>
      )}
    </APIProvider>
  );
}
