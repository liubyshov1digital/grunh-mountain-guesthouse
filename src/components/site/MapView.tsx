import { useEffect, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { SITE } from "./data";

const PEAKS = [
  { name: "Стримба", h: "1719 м", lng: 23.6315, lat: 48.3905 },
  { name: "Негровець", h: "1707 м", lng: 23.7605, lat: 48.4985 },
  { name: "Озеро Синевир", h: "989 м", lng: 23.6828, lat: 48.6176 },
];

export default function MapView() {
  const [loaded, setLoaded] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);

  useEffect(() => {
    if (!ref.current) return;
    maplibregl.setWorkerUrl("https://cdn.jsdelivr.net/npm/maplibre-gl@6.22.0/dist/maplibre-gl-worker.mjs");
    const map = new maplibregl.Map({
      container: ref.current,
      style: {
        version: 8,
        sources: {
          sat: {
            type: "raster",
            tiles: ["https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"],
            tileSize: 256,
            attribution: "Супутник: Esri © OpenStreetMap",
          },
        },
        layers: [{ id: "sat", type: "raster", source: "sat", paint: { "raster-saturation": -0.35, "raster-brightness-max": 0.62, "raster-contrast": 0.1, "raster-hue-rotate": 8 } }],
      },
      center: [SITE.coords.lng + 0.06, SITE.coords.lat + 0.03],
      zoom: 10.3,
      pitch: 35,
      scrollZoom: true,
      attributionControl: { compact: false },
    });
    mapRef.current = map;
    map.on("load", () => setLoaded(true));

    const home = document.createElement("div");
    home.innerHTML = `<div style="display:flex;flex-direction:column;align-items:center;transform:translateY(-38px)">
      <div style="padding:10px 18px;border-radius:14px;background:linear-gradient(135deg,rgba(255,255,255,.28),rgba(255,255,255,.1));border:1px solid rgba(255,255,255,.3);backdrop-filter:blur(14px);color:#fff;text-align:center;font-family:Montserrat,sans-serif">
        <div style="font-size:17px;font-weight:400">${SITE.name}</div><div style="font-size:11px;opacity:.8;margin-top:2px">Горб, ${SITE.village}</div></div>
      <div style="width:1px;height:28px;background:rgba(255,255,255,.6)"></div>
      <div style="width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 0 0 5px rgba(233,165,106,.55),0 0 22px rgba(233,165,106,.9)"></div></div>`;
    new maplibregl.Marker({ element: home }).setLngLat([SITE.coords.lng, SITE.coords.lat]).addTo(map);

    for (const p of PEAKS) {
      const el = document.createElement("div");
      el.innerHTML = `<div style="text-align:center;color:#fff;font-family:Montserrat,sans-serif;text-shadow:0 1px 6px rgba(0,0,0,.7)"><div style="font-size:14px">${p.name}</div><div style="font-size:10px;opacity:.85">${p.h}</div><div style="margin:3px auto 0;width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-bottom:8px solid #fff"></div></div>`;
      new maplibregl.Marker({ element: el }).setLngLat([p.lng, p.lat]).addTo(map);
    }
    return () => map.remove();
  }, []);

  return (
    <>
      <div ref={ref} data-testid="location-map" data-loaded={loaded} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
      <div className="absolute bottom-24 right-6 z-10 flex flex-col overflow-hidden rounded-full glass md:right-[max(1.5rem,calc((100vw-1180px)/2))]">
        <button aria-label="Наблизити" onClick={() => mapRef.current?.zoomIn()} className="h-11 w-12 text-2xl font-light text-foreground">+</button>
        <button aria-label="Віддалити" onClick={() => mapRef.current?.zoomOut()} className="h-11 w-12 text-2xl font-light text-foreground">−</button>
      </div>
    </>
  );
}
