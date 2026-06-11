import React, { useEffect, useRef, useState } from "react";
import { MapPin, Navigation, Sliders, ShieldCheck, Heart, ExternalLink, RefreshCw, ZoomIn, Search, Map } from "lucide-react";
import { Product } from "../types";

interface CampusMapProps {
  products: Product[];
  onSelectProduct: (id: string) => void;
  isDarkMode: boolean;
}

const LANDMARKS = [
  { name: "CSE Lab Block", coord: [13.0283, 80.2023], description: "Programming laboratories and computer science engineering headquarters." },
  { name: "Central Library", coord: [13.0287, 80.2015], description: "State technical textbooks collection and academic reference archives." },
  { name: "Mega Hostel Block", coord: [13.0272, 80.2002], description: "Senior and junior lodging blocks, hostel essentials trade central." },
  { name: "Main Canteen Secure Lobby", coord: [13.0290, 80.2005], description: "Monitored campus transaction meet-up exchange lobby with CC surveillance." },
  { name: "Main Admin Lawn", coord: [13.0280, 80.2010], description: "Institutional building gateway, open public assembly park." }
];

const getProductCoord = (product: Product): { coord: [number, number], landmarkName: string } => {
  if (product.category === "Electronics") {
    return { coord: [13.0283, 80.2023], landmarkName: "CSE Lab Block" };
  }
  if (product.category === "Books" || product.category === "Stationery") {
    return { coord: [13.0287, 80.2015], landmarkName: "Central Library" };
  }
  if (product.category === "Hostel Essentials" || product.category === "Cycles" || product.category === "Furniture") {
    return { coord: [13.0272, 80.2002], landmarkName: "Mega Hostel Block" };
  }
  if (product.id === "prod_fake") {
    return { coord: [13.0290, 80.2005], landmarkName: "Main Canteen Secure Lobby" };
  }
  // Deterministic hash assignment based on ID chars
  const sum = product.id.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const idx = sum % LANDMARKS.length;
  const landmark = LANDMARKS[idx];
  return { coord: landmark.coord as [number, number], landmarkName: landmark.name };
};

// Calculate distance in meters using Haversine formula
const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371e3; // Earth radius in meters
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // in meters
};

export const CampusMap: React.FC<CampusMapProps> = ({ products, onSelectProduct, isDarkMode }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const leafletLoadedRef = useRef<boolean>(false);
  const layerGroupRef = useRef<any>(null);
  const circleOverlayRef = useRef<any>(null);

  // Map Filter Coordinates center (defaults to Main Admin Lawn)
  const [centerLoc, setCenterLoc] = useState<[number, number]>([13.0280, 80.2010]);
  const [activeCenterName, setActiveCenterName] = useState<string>("Main Admin Lawn");
  const [searchRadius, setSearchRadius] = useState<number>(300); // meters
  const [isLeafletReady, setIsLeafletReady] = useState(false);

  // Dynamic products residing within the active radius search range hook
  const nearbyProducts = products.map(p => {
    const geo = getProductCoord(p);
    const dist = calculateDistance(centerLoc[0], centerLoc[1], geo.coord[0], geo.coord[1]);
    return { ...p, geo, distance: Math.round(dist) };
  }).filter(p => p.distance <= searchRadius);

  // Dynamically Load Leaflet CDN script & styles safely to bypass Vite import hassles
  useEffect(() => {
    if (leafletLoadedRef.current) {
      setIsLeafletReady(true);
      return;
    }

    // CSS
    if (!document.getElementById("leaflet-cdn-css")) {
      const link = document.createElement("link");
      link.id = "leaflet-cdn-css";
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }

    // JS
    if (!document.getElementById("leaflet-cdn-js")) {
      const script = document.createElement("script");
      script.id = "leaflet-cdn-js";
      script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
      script.async = true;
      script.onload = () => {
        leafletLoadedRef.current = true;
        setIsLeafletReady(true);
      };
      document.body.appendChild(script);
    } else {
      leafletLoadedRef.current = true;
      setIsLeafletReady(true);
    }
  }, []);

  // Initialize and update the Leaflet map state
  useEffect(() => {
    if (!isLeafletReady || !mapContainerRef.current) return;

    const L = (window as any).L;
    if (!L) return;

    // Destroy existing map if it exists
    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }

    // Setup Leaflet map instance
    const initialMap = L.map(mapContainerRef.current, {
      center: centerLoc,
      zoom: 17,
      zoomControl: true,
      maxZoom: 19,
      minZoom: 15
    });

    mapRef.current = initialMap;

    // Load stylish tiles based on isDarkMode criteria (CartoDB looks extremely modern and high density)
    const tileURL = isDarkMode
      ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
      : "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png";

    const attribution = isDarkMode
      ? '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
      : '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>';

    L.tileLayer(tileURL, { attribution }).addTo(initialMap);

    // Initialise layered markers group for easy updates
    layerGroupRef.current = L.layerGroup().addTo(initialMap);

    // Initialise search radius circle guide overlay
    circleOverlayRef.current = L.circle(centerLoc, {
      color: "#6366f1", // Indigo
      fillColor: "#6366f1",
      fillOpacity: 0.12,
      radius: searchRadius,
      weight: 1.5,
      dashArray: "4, 6"
    }).addTo(initialMap);

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [isLeafletReady, isDarkMode]);

  // Update center circle overlays and markers when state filters change
  useEffect(() => {
    const L = (window as any).L;
    if (!L || !mapRef.current || !layerGroupRef.current) return;

    // Update map view position smoothly
    mapRef.current.setView(centerLoc, mapRef.current.getZoom());

    // Update circle ranges
    if (circleOverlayRef.current) {
      circleOverlayRef.current.setLatLng(centerLoc);
      circleOverlayRef.current.setRadius(searchRadius);
    }

    // Clear old markers
    layerGroupRef.current.clearLayers();

    // Define beautiful custom SVG markup icons for campus landmarks vs available products
    const centerIconSVG = `
      <div class="flex items-center justify-center w-8 h-8 rounded-full bg-indigo-600 text-white shadow-lg border-2 border-white animate-pulse">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/></svg>
      </div>
    `;

    const landmarkIconSVG = `
      <div class="flex items-center justify-center w-6 h-6 rounded-full bg-slate-800 dark:bg-slate-700 text-white shadow-md border border-white">
        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c0 2 2 3 6 3s6-1 6-3v-5"/></svg>
      </div>
    `;

    const productIconSVG = `
      <div class="flex items-center justify-center w-7 h-7 rounded-md bg-emerald-600 text-white shadow-md border-2 border-white transform hover:scale-115 duration-200">
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
      </div>
    `;

    const centerIcon = L.divIcon({
      html: centerIconSVG,
      className: "dummy-leaflet-class",
      iconSize: [32, 32],
      iconAnchor: [16, 16]
    });

    const landmarkIcon = L.divIcon({
      html: landmarkIconSVG,
      className: "dummy-leaflet-class",
      iconSize: [24, 24],
      iconAnchor: [12, 12]
    });

    const productIcon = L.divIcon({
      html: productIconSVG,
      className: "dummy-leaflet-class",
      iconSize: [28, 28],
      iconAnchor: [14, 14]
    });

    // 1. Add Center Locator pin marker
    L.marker(centerLoc, { icon: centerIcon })
      .bindPopup(`<div style="font-family: inherit; font-size: 11px; font-weight: 700; color: #1e293b;">🎯 RADAR SENSOR SOURCE:<br/>${activeCenterName}</div>`)
      .addTo(layerGroupRef.current);

    // 2. Add other landmarks pins mapping
    LANDMARKS.forEach((l) => {
      if (l.name === activeCenterName) return; // Skip center itself
      L.marker(l.coord, { icon: landmarkIcon })
        .bindPopup(`
          <div style="font-family: sans-serif; font-size: 11px; padding: 2px;">
            <strong class="text-slate-800" style="font-weight: 800; display: block; border-b: 1px solid #e2e8f0; padding-bottom: 2px; margin-bottom: 3px;">🏛️ ${l.name}</strong>
            <span class="text-slate-500" style="font-size: 10px; line-height: 1.2; display: block;">${l.description}</span>
          </div>
        `)
        .addTo(layerGroupRef.current);
    });

    // 3. Add pins/markers for nearby filtered listings
    nearbyProducts.forEach((p) => {
      const popupContent = `
        <div style="font-family: sans-serif; width: 145px; padding: 4px; box-sizing: border-box;">
          <img src="${p.images[0]}" style="width: 135px; height: 75px; object-cover: cover; border-radius: 4px; display: block; margin-bottom: 6px; box-shadow: 0 1px 2px rgba(0,0,0,0.1);" referrerPolicy="no-referrer" />
          <strong style="font-size: 11px; font-weight: bold; color: #0f172a; display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${p.name}</strong>
          <div style="font-size: 10px; font-weight: 700; color: #4f46e5; margin: 2px 0 4px 0;">Rs. ${p.price.toLocaleString()}</div>
          <div style="font-size: 9px; uppercase: true; font-weight: 800; background: #f1f5f9; padding: 1px 4px; border-radius: 3px; display: inline-block; color: #475569; margin-bottom: 6px;">${p.condition}</div>
          <button id="view-map-prod-${p.id}" style="width: 100%; height: 22px; line-height: 20px; background: #4f46e5; border: none; font-size: 9px; font-weight: 800; text-align: center; color: white; border-radius: 3px; cursor: pointer; display: block;">View Details &rarr;</button>
        </div>
      `;

      const marker = L.marker(p.geo.coord, { icon: productIcon })
        .bindPopup(popupContent, { maxWidth: 180 })
        .addTo(layerGroupRef.current);

      // Handle custom detail navigation click from leaflet map popups
      marker.on("popupopen", () => {
        const btn = document.getElementById(`view-map-prod-${p.id}`);
        if (btn) {
          btn.addEventListener("click", () => {
            onSelectProduct(p.id);
          });
        }
      });
    });

  }, [centerLoc, activeCenterName, searchRadius, isLeafletReady, products.length]);

  return (
    <div className="border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 p-5 rounded-lg shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch w-full animate-fade-in relative z-20">
      
      {/* Parameters panel controls side (4 cols) */}
      <div className="lg:col-span-4 flex flex-col justify-between space-y-4">
        <div className="space-y-4">
          
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded bg-indigo-500 text-white flex items-center justify-center">
              <Map size={15} />
            </div>
            <div>
              <h3 className="font-extrabold text-xs text-slate-800 dark:text-slate-100 uppercase tracking-wider leading-none">
                Campus Radar Map
              </h3>
              <span className="text-[10px] text-slate-400 font-mono tracking-tight block mt-1">POWERED BY LEAFLET & OPENSTREETMAP</span>
            </div>
          </div>

          <p className="text-[11px] text-slate-505 dark:text-slate-400 leading-normal">
            Locate textbook trade-ins, laptops, cycle shares, and hostel essential handovers physically near your hostel or lecture block.
          </p>

          {/* Active Center select */}
          <div className="space-y-1.5 border-t border-slate-100 dark:border-slate-800 pt-3">
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 block uppercase tracking-wide">Radar Source Landmark</span>
            <div className="grid grid-cols-2 gap-1.5">
              {LANDMARKS.map((l) => {
                const isActive = activeCenterName === l.name;
                return (
                  <button
                    key={l.name}
                    onClick={() => {
                      setCenterLoc(l.coord as [number, number]);
                      setActiveCenterName(l.name);
                    }}
                    className={`px-2 py-1.5 rounded text-[10px] font-bold text-left transition-all truncate border cursor-pointer ${
                      isActive
                        ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                        : "bg-slate-50 text-slate-650 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-705 text-slate-400"
                    }`}
                    title={l.description}
                  >
                    🏛️ {l.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Radius selector slider */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 dark:text-slate-400 block uppercase tracking-wide">
              <span>Radius Range Locator</span>
              <span className="font-mono text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded text-[9px] font-black">{searchRadius} meters</span>
            </div>
            
            <input
              type="range"
              min="50"
              max="1000"
              step="50"
              value={searchRadius}
              onChange={(e) => setSearchRadius(Number(e.target.value))}
              className="w-full accent-indigo-600 cursor-pointer h-1 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none"
            />
            <div className="flex justify-between text-[8px] text-slate-400 font-bold font-mono">
              <span>50M (Inside building)</span>
              <span>1000M (Campus Radius)</span>
            </div>
          </div>

        </div>

        {/* Nearby list count ticker summary */}
        <div className="p-3.5 rounded bg-emerald-500/5 dark:bg-emerald-950/10 border border-emerald-500/15 space-y-1.5 border-dashed">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-extrabold uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck size={13} /> Secure lobby active
            </span>
            <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 bg-white dark:bg-slate-950 px-1.5 py-0.5 rounded font-black border border-emerald-500/10">
              {nearbyProducts.length} Inside Rad
            </span>
          </div>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug">
            Sellers are clustered inside campus grounds. Select listings to inspect condition summaries and meet at the <b>Main Canteen Secure CC Lobby</b>.
          </p>
        </div>

      </div>

      {/* Map container display block (8 cols) */}
      <div className="lg:col-span-8 border border-slate-200 dark:border-slate-800 rounded overflow-hidden relative min-h-[300px] md:min-h-[350px] shadow-inner bg-slate-50 dark:bg-slate-950">
        
        {/* Loader map status overlay */}
        {!isLeafletReady && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-white dark:bg-slate-950 z-50 p-6 text-center space-y-3">
            <RefreshCw className="text-indigo-600 dark:text-indigo-400 animate-spin" size={24} />
            <p className="text-xs font-bold text-slate-500">Mapping State Engineering College blueprints from OpenStreetMap GPS grids...</p>
          </div>
        )}

        {/* Physical Leaflet mount container */}
        <div ref={mapContainerRef} className="absolute inset-0 w-full h-full" id="campus-leaflet-map-host" style={{ zIndex: 1 }} />

      </div>

    </div>
  );
};
