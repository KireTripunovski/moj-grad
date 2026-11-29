"use client";

import "leaflet/dist/leaflet.css";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";

type MapLocation = {
  id: string;
  name: string;
  type: "CLUB" | "ART" | "FOOD";
  latitude: number;
  longitude: number;
};

type Props = {
  center: [number, number];
  locations: MapLocation[];
};

const COLORS = {
  CLUB: "#a78bfa",
  ART: "#38bdf8",
  FOOD: "#f59e0b",
};

export default function MapView({ center, locations }: Props) {
  return (
    <MapContainer
      key={center.join(",")}
      center={center}
      zoom={13}
      scrollWheelZoom
      className="h-96 w-full rounded-xl border border-neutral-800"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
      />
      {locations.map((l) => (
        <CircleMarker
          key={l.id}
          center={[l.latitude, l.longitude]}
          radius={9}
          pathOptions={{
            color: "#ffffff",
            weight: 2,
            fillColor: COLORS[l.type],
            fillOpacity: 0.95,
          }}
        >
          <Popup>
            <strong>{l.name}</strong>
            <br />
            {l.type}
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
