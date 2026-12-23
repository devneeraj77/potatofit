"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Circle,
  Polyline,
  LayersControl,
  LayerGroup,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  MapPin,
  Footprints,
  Navigation,
  Layers,
  Crosshair,
  ShieldCheck,
  Store,
  Sparkles,
  Clock,
  LocateFixed,
} from "lucide-react";

import {
  calculateWalkingMetrics,
  USER_LOCATION_PRESETS,
  type MapVendor,
  type SavedUserLocation,
  type WalkingMetrics,
} from "@/lib/mandi-geo";

function createVendorIcon(vendor: MapVendor, isSelected: boolean): L.DivIcon {
  const isMandi = vendor.category === "Vegetable Mandi";
  const isVerifiedOrganic = vendor.category === "Organic Grocer" && vendor.verified;
  const bg = isMandi ? "#10b981" : isVerifiedOrganic ? "#d97706" : "#6366f1";
  const ring = isSelected ? "0 0 0 4px rgba(247,254,114,0.85)" : "0 2px 8px rgba(0,0,0,0.45)";
  const size = isSelected ? 34 : 28;
  const label = isMandi ? "M" : isVerifiedOrganic ? "O" : "V";

  return L.divIcon({
    className: "uchitatvam-vendor-marker",
    html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${bg};border:2.5px solid #ffffff;box-shadow:${ring};display:flex;align-items:center;justify-content:center;color:#ffffff;font-weight:800;font-size:12px;font-family:monospace;">${label}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

const userLocationIcon = L.divIcon({
  className: "uchitatvam-user-marker",
  html: `<div style="width:26px;height:26px;border-radius:9999px;background:#1F1E1C;border:3px solid #B44C3B;box-shadow:0 0 0 5px rgba(247,254,114,0.28);display:flex;align-items:center;justify-content:center;"><div style="width:8px;height:8px;border-radius:9999px;background:#B44C3B;"></div></div>`,
  iconSize: [26, 26],
  iconAnchor: [13, 13],
  popupAnchor: [0, -14],
});

function MapViewportController({
  focusCoords,
  fitPoints,
}: {
  focusCoords: [number, number] | null;
  fitPoints: Array<[number, number]>;
}) {
  const map = useMap();

  useEffect(() => {
    if (focusCoords) {
      map.flyTo(focusCoords, 13, { duration: 0.7 });
      return;
    }
    if (fitPoints.length >= 2) {
      const bounds = L.latLngBounds(fitPoints);
      map.fitBounds(bounds, { padding: [44, 44], maxZoom: 13 });
    } else if (fitPoints.length === 1) {
      map.setView(fitPoints[0], 12);
    }
  }, [focusCoords, fitPoints, map]);

  return null;
}

function MapClickPinHandler({
  enabled,
  onPickLocation,
}: {
  enabled: boolean;
  onPickLocation: (lat: number, lng: number) => void;
}) {
  useMapEvents({
    click(e) {
      if (enabled) {
        onPickLocation(e.latlng.lat, e.latlng.lng);
      }
    },
  });
  return null;
}

interface VendorsMandiMapProps {
  vendors: MapVendor[];
  selectedVendorId: string | null;
  onSelectVendor: (vendorId: string | null) => void;
  userLocation: SavedUserLocation;
  onUpdateUserLocation: (loc: SavedUserLocation) => void;
}

export default function VendorsMandiMap({
  vendors,
  selectedVendorId,
  onSelectVendor,
  userLocation,
  onUpdateUserLocation,
}: VendorsMandiMapProps) {
  const [showMandiHubs, setShowMandiHubs] = useState(true);
  const [showVerifiedOrganic, setShowVerifiedOrganic] = useState(true);
  const [showOtherVendors, setShowOtherVendors] = useState(true);
  const [showConcentration, setShowConcentration] = useState(true);
  const [isPickingPin, setIsPickingPin] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [focusCoords, setFocusCoords] = useState<[number, number] | null>(null);

  const mandiHubs = useMemo(
    () => vendors.filter((v) => v.category === "Vegetable Mandi"),
    [vendors]
  );
  const verifiedOrganicGrocers = useMemo(
    () => vendors.filter((v) => v.category === "Organic Grocer" && v.verified),
    [vendors]
  );
  const otherVendors = useMemo(
    () =>
      vendors.filter(
        (v) =>
          v.category !== "Vegetable Mandi" &&
          !(v.category === "Organic Grocer" && v.verified)
      ),
    [vendors]
  );

  // Compute walking distance from user's saved location to each vendor
  const vendorDistances = useMemo(() => {
    const map = new Map<string, WalkingMetrics>();
    for (const v of vendors) {
      map.set(
        v.id,
        calculateWalkingMetrics(userLocation.lat, userLocation.lng, v.lat, v.lng)
      );
    }
    return map;
  }, [vendors, userLocation.lat, userLocation.lng]);

  // Nearest Mandi Hubs sorted by walking distance
  const nearestMandiHubs = useMemo(() => {
    return [...mandiHubs]
      .map((hub) => ({
        hub,
        walk: vendorDistances.get(hub.id)!,
      }))
      .sort((a, b) => a.walk.walkingKm - b.walk.walkingKm);
  }, [mandiHubs, vendorDistances]);

  // City concentration clusters (highlights where vendor & athlete density peaks)
  const concentrationClusters = useMemo(() => {
    const groups = new Map<
      string,
      { city: string; latSum: number; lngSum: number; count: number; totalAthletes: number }
    >();
    for (const v of vendors) {
      const existing = groups.get(v.city) ?? {
        city: v.city,
        latSum: 0,
        lngSum: 0,
        count: 0,
        totalAthletes: 0,
      };
      existing.latSum += v.lat;
      existing.lngSum += v.lng;
      existing.count += 1;
      existing.totalAthletes += v.athletesMapped;
      groups.set(v.city, existing);
    }
    return Array.from(groups.values()).map((g) => ({
      city: g.city,
      lat: g.latSum / g.count,
      lng: g.lngSum / g.count,
      count: g.count,
      totalAthletes: g.totalAthletes,
      radiusMeters: Math.min(9500, 1800 + g.count * 1200 + g.totalAthletes * 2.4),
    }));
  }, [vendors]);

  const selectedVendor = useMemo(
    () => vendors.find((v) => v.id === selectedVendorId) ?? nearestMandiHubs[0]?.hub ?? null,
    [vendors, selectedVendorId, nearestMandiHubs]
  );

  const selectedWalkMetrics = selectedVendor
    ? vendorDistances.get(selectedVendor.id) ?? null
    : null;

  const fitPoints = useMemo<Array<[number, number]>>(() => {
    const pts: Array<[number, number]> = [[userLocation.lat, userLocation.lng]];
    for (const v of vendors) {
      if (v.category === "Vegetable Mandi" && !showMandiHubs) continue;
      if (v.category === "Organic Grocer" && v.verified && !showVerifiedOrganic) continue;
      if (
        v.category !== "Vegetable Mandi" &&
        !(v.category === "Organic Grocer" && v.verified) &&
        !showOtherVendors
      )
        continue;
      pts.push([v.lat, v.lng]);
    }
    return pts;
  }, [vendors, userLocation.lat, userLocation.lng, showMandiHubs, showVerifiedOrganic, showOtherVendors]);

  const handleUseBrowserGps = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGpsStatus("Geolocation unavailable in this browser.");
      return;
    }
    setGpsStatus("Locating...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextLoc: SavedUserLocation = {
          label: `Saved GPS (${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)})`,
          city: "Custom GPS",
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        onUpdateUserLocation(nextLoc);
        setFocusCoords([nextLoc.lat, nextLoc.lng]);
        setGpsStatus("GPS location saved.");
        setTimeout(() => setGpsStatus(null), 2500);
      },
      () => {
        setGpsStatus("Location permission denied. Choose a city preset or click the map.");
        setTimeout(() => setGpsStatus(null), 3500);
      },
      { enableHighAccuracy: false, timeout: 6000 }
    );
  };

  const handleSelectPreset = (presetLabel: string) => {
    const found = USER_LOCATION_PRESETS.find((p) => p.label === presetLabel);
    if (!found) return;
    onUpdateUserLocation(found);
    setFocusCoords([found.lat, found.lng]);
  };

  const handleMapClickPick = (lat: number, lng: number) => {
    const nextLoc: SavedUserLocation = {
      label: `Pinned Location (${lat.toFixed(3)}, ${lng.toFixed(3)})`,
      city: "Custom Pin",
      lat,
      lng,
    };
    onUpdateUserLocation(nextLoc);
    setIsPickingPin(false);
    setFocusCoords([lat, lng]);
  };

  return (
    <div className="bg-white dark:bg-[#111210] border border-gray-200 dark:border-white/[0.08] rounded-none overflow-hidden shadow-sm">
      {/* Map Control Header */}
      <div className="p-4 sm:p-5 border-b border-gray-200 dark:border-white/[0.08] space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-gray-500 dark:text-[#9a9d88]">
              <Layers className="w-3.5 h-3.5 text-emerald-600 dark:text-[var(--accent-brand)]" />
              <span>Spatial Mandi Intelligence</span>
              <span>·</span>
              <span>{mandiHubs.length} Mandi Hubs</span>
              <span>·</span>
              <span>{verifiedOrganicGrocers.length} Verified Organic Grocers</span>
            </div>
            <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white mt-0.5">
              Registered Mandi Hubs &amp; Vendor Concentration Map
            </h2>
          </div>

          {/* Saved User Location Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 bg-gray-100 dark:bg-white/[0.05] border border-gray-200 dark:border-white/[0.1] rounded-[2px] px-2.5 py-1.5 text-xs">
              <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-[var(--accent-brand)] shrink-0" />
              <label htmlFor="saved-location-select" className="sr-only">
                Saved User Location
              </label>
              <select
                id="saved-location-select"
                value={
                  USER_LOCATION_PRESETS.some((p) => p.label === userLocation.label)
                    ? userLocation.label
                    : "__custom__"
                }
                onChange={(e) => {
                  if (e.target.value !== "__custom__") {
                    handleSelectPreset(e.target.value);
                  }
                }}
                className="bg-transparent text-xs font-semibold text-gray-900 dark:text-white focus:outline-none max-w-[205px] truncate cursor-pointer"
              >
                {!USER_LOCATION_PRESETS.some((p) => p.label === userLocation.label) && (
                  <option value="__custom__" className="bg-white dark:bg-[#161714]">
                    {userLocation.label}
                  </option>
                )}
                {USER_LOCATION_PRESETS.map((preset) => (
                  <option
                    key={preset.label}
                    value={preset.label}
                    className="bg-white dark:bg-[#161714]"
                  >
                    {preset.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleUseBrowserGps}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[2px] text-xs font-semibold bg-gray-100 hover:bg-gray-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.12] text-gray-800 dark:text-white border border-gray-200 dark:border-white/[0.1] transition-colors cursor-pointer"
            >
              <LocateFixed className="w-3.5 h-3.5 text-emerald-600 dark:text-[var(--accent-brand)]" />
              <span>Use GPS</span>
            </button>

            <button
              type="button"
              onClick={() => setIsPickingPin((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[2px] text-xs font-semibold border transition-colors cursor-pointer ${
                isPickingPin
                  ? "bg-[var(--accent-action)] text-[var(--accent-action-fg)] border-[var(--accent-brand-border)]"
                  : "bg-gray-100 hover:bg-gray-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.12] text-gray-800 dark:text-white border-gray-200 dark:border-white/[0.1]"
              }`}
            >
              <Crosshair className="w-3.5 h-3.5" />
              <span>{isPickingPin ? "Click Map to Save Pin" : "Set Pin on Map"}</span>
            </button>

            <button
              type="button"
              onClick={() => setFocusCoords(null)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[2px] text-xs font-semibold bg-gray-100 hover:bg-gray-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.12] text-gray-700 dark:text-[#d0d3c3] border border-gray-200 dark:border-white/[0.1] transition-colors cursor-pointer"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>Fit All</span>
            </button>
          </div>
        </div>

        {/* Spatial Layer Quick-Toggles */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowMandiHubs((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] text-xs font-semibold border transition-colors cursor-pointer ${
                showMandiHubs
                  ? "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-500/40"
                  : "bg-transparent text-gray-500 dark:text-[#7c806a] border-gray-200 dark:border-white/[0.08]"
              }`}
            >
              <Store className="w-3.5 h-3.5" />
              <span>Mandi Hubs ({mandiHubs.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setShowVerifiedOrganic((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] text-xs font-semibold border transition-colors cursor-pointer ${
                showVerifiedOrganic
                  ? "bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-500/40"
                  : "bg-transparent text-gray-500 dark:text-[#7c806a] border-gray-200 dark:border-white/[0.08]"
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Verified Organic Grocers ({verifiedOrganicGrocers.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setShowOtherVendors((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] text-xs font-semibold border transition-colors cursor-pointer ${
                showOtherVendors
                  ? "bg-indigo-50 dark:bg-indigo-500/15 text-indigo-800 dark:text-indigo-300 border-indigo-300 dark:border-indigo-500/40"
                  : "bg-transparent text-gray-500 dark:text-[#7c806a] border-gray-200 dark:border-white/[0.08]"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Dairy &amp; Superfoods ({otherVendors.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setShowConcentration((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] text-xs font-semibold border transition-colors cursor-pointer ${
                showConcentration
                  ? "bg-[var(--accent-brand-subtle)] dark:bg-[var(--accent-brand-subtle)] text-gray-900 dark:text-[var(--accent-brand)] border-[#b7bf2d] dark:border-[var(--accent-brand-border)]"
                  : "bg-transparent text-gray-500 dark:text-[#7c806a] border-gray-200 dark:border-white/[0.08]"
              }`}
            >
              <span>Concentration Halos</span>
            </button>
          </div>

          {gpsStatus && (
            <span className="text-xs font-mono text-emerald-600 dark:text-[var(--accent-brand)]">
              {gpsStatus}
            </span>
          )}
        </div>
      </div>

      {/* Interactive React Leaflet Canvas */}
      <div className="relative h-[420px] sm:h-[460px] w-full z-0">
        <MapContainer
          center={[userLocation.lat, userLocation.lng]}
          zoom={12}
          scrollWheelZoom={true}
          className="h-full w-full z-0"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; CARTO'
            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          />

          <MapViewportController focusCoords={focusCoords} fitPoints={fitPoints} />
          <MapClickPinHandler enabled={isPickingPin} onPickLocation={handleMapClickPick} />

          {/* Native Leaflet LayersControl for Spatial Filtering */}
          <LayersControl position="topright">
            {/* Layer 1: Vendor Concentration Zones */}
            <LayersControl.Overlay checked={showConcentration} name="Vendor Concentration Zones">
              <LayerGroup>
                {showConcentration &&
                  concentrationClusters.map((cluster) => (
                    <Circle
                      key={cluster.city}
                      center={[cluster.lat, cluster.lng]}
                      radius={cluster.radiusMeters}
                      pathOptions={{
                        color: "#10b981",
                        fillColor: "#B44C3B",
                        fillOpacity: Math.min(0.32, 0.12 + cluster.count * 0.05),
                        weight: 1.5,
                        dashArray: "4 4",
                      }}
                    >
                      <Popup>
                        <div className="text-xs space-y-1 min-w-[175px]">
                          <p className="font-bold text-gray-900">{cluster.city} Cluster</p>
                          <p className="text-gray-600">
                            {cluster.count} registered vendor{cluster.count > 1 ? "s" : ""} ·{" "}
                            <strong className="font-mono">
                              {cluster.totalAthletes.toLocaleString()}
                            </strong>{" "}
                            athletes mapped
                          </p>
                        </div>
                      </Popup>
                    </Circle>
                  ))}
              </LayerGroup>
            </LayersControl.Overlay>

            {/* Layer 2: Mandi Hubs */}
            <LayersControl.Overlay checked={showMandiHubs} name="Mandi Hubs">
              <LayerGroup>
                {showMandiHubs &&
                  mandiHubs.map((vendor) => {
                    const walk = vendorDistances.get(vendor.id);
                    const isSelected = vendor.id === selectedVendor?.id;
                    return (
                      <Marker
                        key={vendor.id}
                        position={[vendor.lat, vendor.lng]}
                        icon={createVendorIcon(vendor, isSelected)}
                        eventHandlers={{
                          click: () => {
                            onSelectVendor(vendor.id);
                            setFocusCoords([vendor.lat, vendor.lng]);
                          },
                        }}
                      >
                        <Popup>
                          <div className="text-xs space-y-1.5 min-w-[210px]">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bold text-gray-900 text-sm">{vendor.name}</span>
                              <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">
                                Mandi Hub
                              </span>
                            </div>
                            <p className="text-gray-600">
                              {vendor.city} · {vendor.athletesMapped.toLocaleString()} athletes mapped
                            </p>
                            {walk && (
                              <div className="pt-1.5 border-t border-gray-200 flex items-center justify-between font-mono text-[11px]">
                                <span className="font-bold text-emerald-700">
                                  Walk: {walk.formattedDistance}
                                </span>
                                <span className="text-gray-600">{walk.formattedTime}</span>
                              </div>
                            )}
                            <p className="text-[11px] text-gray-500">
                              {vendor.specialties.slice(0, 3).join(" · ")}
                            </p>
                          </div>
                        </Popup>
                      </Marker>
                    );
                  })}
              </LayerGroup>
            </LayersControl.Overlay>

            {/* Layer 3: Verified Organic Grocers */}
            <LayersControl.Overlay
              checked={showVerifiedOrganic}
              name="Verified Organic Grocers"
            >
              <LayerGroup>
                {showVerifiedOrganic &&
                  verifiedOrganicGrocers.map((vendor) => {
                    const walk = vendorDistances.get(vendor.id);
                    const isSelected = vendor.id === selectedVendor?.id;
                    return (
                      <Marker
                        key={vendor.id}
                        position={[vendor.lat, vendor.lng]}
                        icon={createVendorIcon(vendor, isSelected)}
                        eventHandlers={{
                          click: () => {
                            onSelectVendor(vendor.id);
                            setFocusCoords([vendor.lat, vendor.lng]);
                          },
                        }}
                      >
                        <Popup>
                          <div className="text-xs space-y-1.5 min-w-[210px]">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bold text-gray-900 text-sm">{vendor.name}</span>
                              <span className="text-[10px] font-mono font-bold text-amber-800 bg-amber-100 px-1.5 py-0.5 rounded">
                                Verified Organic
                              </span>
                            </div>
                            <p className="text-gray-600">
                              {vendor.city} · {vendor.athletesMapped.toLocaleString()} athletes mapped
                            </p>
                            {walk && (
                              <div className="pt-1.5 border-t border-gray-200 flex items-center justify-between font-mono text-[11px]">
                                <span className="font-bold text-amber-700">
                                  Walk: {walk.formattedDistance}
                                </span>
                                <span className="text-gray-600">{walk.formattedTime}</span>
                              </div>
                            )}
                            <p className="text-[11px] text-gray-500">
                              {vendor.specialties.slice(0, 3).join(" · ")}
                            </p>
                          </div>
                        </Popup>
                      </Marker>
                    );
                  })}
              </LayerGroup>
            </LayersControl.Overlay>

            {/* Layer 4: Dairy, Protein & Superfoods */}
            <LayersControl.Overlay
              checked={showOtherVendors}
              name="Dairy, Protein & Superfoods"
            >
              <LayerGroup>
                {showOtherVendors &&
                  otherVendors.map((vendor) => {
                    const walk = vendorDistances.get(vendor.id);
                    const isSelected = vendor.id === selectedVendor?.id;
                    return (
                      <Marker
                        key={vendor.id}
                        position={[vendor.lat, vendor.lng]}
                        icon={createVendorIcon(vendor, isSelected)}
                        eventHandlers={{
                          click: () => {
                            onSelectVendor(vendor.id);
                            setFocusCoords([vendor.lat, vendor.lng]);
                          },
                        }}
                      >
                        <Popup>
                          <div className="text-xs space-y-1.5 min-w-[210px]">
                            <p className="font-bold text-gray-900 text-sm">{vendor.name}</p>
                            <p className="text-gray-600">
                              {vendor.category} · {vendor.city}
                            </p>
                            {walk && (
                              <div className="pt-1.5 border-t border-gray-200 flex items-center justify-between font-mono text-[11px]">
                                <span className="font-bold text-indigo-700">
                                  Walk: {walk.formattedDistance}
                                </span>
                                <span className="text-gray-600">{walk.formattedTime}</span>
                              </div>
                            )}
                          </div>
                        </Popup>
                      </Marker>
                    );
                  })}
              </LayerGroup>
            </LayersControl.Overlay>
          </LayersControl>

          {/* Saved User Location Marker */}
          <Marker position={[userLocation.lat, userLocation.lng]} icon={userLocationIcon}>
            <Popup>
              <div className="text-xs space-y-1">
                <p className="font-bold text-gray-900">Your Saved Location</p>
                <p className="text-gray-600">{userLocation.label}</p>
                <p className="font-mono text-[10px] text-gray-500">
                  {userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)}
                </p>
              </div>
            </Popup>
          </Marker>

          {/* Dashed Walking Path Polyline to Active/Nearest Hub */}
          {selectedVendor && (
            <Polyline
              positions={[
                [userLocation.lat, userLocation.lng],
                [selectedVendor.lat, selectedVendor.lng],
              ]}
              pathOptions={{
                color: "#0f766e",
                weight: 3,
                dashArray: "7 7",
                opacity: 0.85,
              }}
            />
          )}
        </MapContainer>
      </div>

      {/* Walking Distance Summary Strip for Mandi Hubs */}
      <div className="p-4 bg-gray-50/80 dark:bg-[#0D0F0C] border-t border-gray-200 dark:border-white/[0.08]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 text-xs font-bold text-gray-900 dark:text-white">
            <Footprints className="w-4 h-4 text-emerald-600 dark:text-[var(--accent-brand)]" />
            <span>Walking Distance from {userLocation.label}</span>
          </div>
          {selectedVendor && selectedWalkMetrics && (
            <span className="text-xs font-mono text-gray-600 dark:text-[#a8ab96] tabular-nums">
              Selected: <strong className="text-gray-900 dark:text-white">{selectedVendor.name}</strong> ·{" "}
              <strong className="text-emerald-700 dark:text-[var(--accent-brand)]">
                {selectedWalkMetrics.formattedDistance}
              </strong>{" "}
              ({selectedWalkMetrics.formattedTime})
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {nearestMandiHubs.slice(0, 4).map(({ hub, walk }) => {
            const isSelected = hub.id === selectedVendor?.id;
            return (
              <button
                key={hub.id}
                type="button"
                onClick={() => {
                  onSelectVendor(hub.id);
                  setFocusCoords([hub.lat, hub.lng]);
                }}
                className={`text-left rounded-[2px] p-3 border transition-all cursor-pointer ${
                  isSelected
                    ? "bg-emerald-50/90 dark:bg-emerald-500/15 border-emerald-400 dark:border-[var(--accent-brand-border)]"
                    : "bg-white dark:bg-[#141713] border-gray-200 dark:border-white/[0.08] hover:border-emerald-300 dark:hover:border-[var(--border-hairline)]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-gray-900 dark:text-white truncate">
                    {hub.name}
                  </p>
                  <span className="text-[11px] font-mono font-bold text-emerald-700 dark:text-[var(--accent-brand)] shrink-0 tabular-nums">
                    {walk.formattedDistance}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 mt-1 text-[11px] text-gray-500 dark:text-[#9a9d88]">
                  <span className="truncate">{hub.city}</span>
                  <span className="inline-flex items-center gap-1 font-mono shrink-0 tabular-nums">
                    <Clock className="w-3 h-3" />
                    {walk.formattedTime}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
