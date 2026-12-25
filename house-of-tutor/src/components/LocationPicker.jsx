// [FRIEND-B1] map for choosing latitude/longitude (same map and place search as PinLocation)
import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from "react-leaflet";
import axios from "axios";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

const pinIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

function ClickToPin({ onPick }) {
  useMapEvents({ click: (e) => onPick(e.latlng.lat, e.latlng.lng) });
  return null;
}

// moves the map after a search result is picked
function FlyTo({ target }) {
  const map = useMap();
  useEffect(() => {
    if (target) map.flyTo(target, 16);
  }, [target, map]);
  return null;
}

function LocationPicker({ latitude, longitude, onPick }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [message, setMessage] = useState("");
  const [target, setTarget] = useState(null);

  const hasPin = latitude !== "" && longitude !== "";
  const position = hasPin ? [Number(latitude), Number(longitude)] : null;

  const search = async () => {
    if (!query.trim()) return;
    setMessage("Searching...");
    setResults([]);
    try {
      const res = await axios.get("https://nominatim.openstreetmap.org/search", {
        params: { format: "json", limit: 5, countrycodes: "pk", q: query.trim() },
      });
      setResults(res.data);
      setMessage(res.data.length ? "" : "No results found");
    } catch {
      setMessage("Search failed. Please try again.");
    }
  };

  const pickResult = (r) => {
    const point = [Number(r.lat), Number(r.lon)];
    onPick(...point);
    setTarget(point);
    setResults([]);
  };

  return (
    <div>
      <label className="td-modal-label">Pin your location</label>
      <div style={{ display: "flex", gap: 8 }}>
        <input
          className="td-modal-input"
          placeholder="Search your area or address..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            e.preventDefault(); // don't submit the profile form
            search();
          }}
        />
        <button type="button" className="td-cancel-btn" onClick={search}>Search</button>
      </div>
      {message && <p className="location-search-msg">{message}</p>}
      {results.length > 0 && (
        <ul className="location-search-results">
          {results.map((r) => (
            <li key={r.place_id} onClick={() => pickResult(r)}>{r.display_name}</li>
          ))}
        </ul>
      )}
      <MapContainer
        center={position || [33.6844, 73.0479]}
        zoom={position ? 15 : 11}
        style={{ height: 240, width: "100%", borderRadius: 12, marginTop: 8 }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        <ClickToPin onPick={onPick} />
        <FlyTo target={target} />
        {position && <Marker position={position} icon={pinIcon} />}
      </MapContainer>
      <p className="td-modal-subtitle" style={{ margin: "6px 0 0" }}>
        {position ? `Pinned: ${position[0].toFixed(5)}, ${position[1].toFixed(5)}` : "Click the map to drop your pin."}
      </p>
    </div>
  );
}

export default LocationPicker;
