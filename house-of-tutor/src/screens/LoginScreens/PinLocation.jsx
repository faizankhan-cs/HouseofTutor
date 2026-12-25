import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from "react-leaflet";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { API_LOGIN } from "../../assets/config"; 
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Marker Icon Fix (Standard Leaflet icons don't work well with React/Vite/Webpack)
const DefaultIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

// MapContainer's center prop only applies on first render, so fly the map on position change
function RecenterMap({ position }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo([position.lat, position.lng], 16);
  }, [position.lat, position.lng, map]);
  return null;
}

function PinLocation() {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Teacher ya Student signup se aayi hui ID pakarna
  const userId = location.state?.userId; 

  // Initial State: Null rakha hai taake loading check kar sakein
  const [position, setPosition] = useState(null);

  // Place search
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchMsg, setSearchMsg] = useState("");

  const handleSearch = async () => {
    const q = query.trim();
    if (!q) return;
    setSearching(true);
    setSearchMsg("");
    setResults([]);
    try {
      const res = await axios.get("https://nominatim.openstreetmap.org/search", {
        params: { format: "json", limit: 5, countrycodes: "pk", q },
      });
      if (res.data.length === 0) setSearchMsg("No results found");
      setResults(res.data);
    } catch (error) {
      console.error("Place Search Error:", error);
      setSearchMsg("Search failed. Please try again.");
    } finally {
      setSearching(false);
    }
  };

  const handlePickResult = (r) => {
    setPosition({ lat: parseFloat(r.lat), lng: parseFloat(r.lon) });
    setResults([]);
    setSearchMsg("");
  };

  // Auto-fetch current location of the Teacher
  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setPosition({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => setPosition({ lat: 33.6844, lng: 73.0479 }) // Default: Islamabad/Pindi if blocked
      );
    } else {
      setPosition({ lat: 33.6844, lng: 73.0479 });
    }
  }, []);

  // Map Click Handler to update position
  function LocationMarker() {
    useMapEvents({
      click(e) { setPosition(e.latlng); },
    });
    return position ? <Marker position={position}></Marker> : null;
  }

  const handleConfirmLocation = async () => {
    if (!userId || !position) {
      alert("User ID missing. Please register again.");
      return;
    }

    try {
      // ✅ Teacher/Student dono ke liye same backend logic
      const response = await axios.post(`${API_LOGIN}/update-location`, {
        userId: userId,
        latitude: position.lat.toString(),
        longitude: position.lng.toString()
      });

      if (response.status === 200) {
        alert("Teacher location saved successfully! You can now login.");
        navigate("/"); 
      }
    } catch (error) {
      console.error("Location Update Error:", error);
      alert(error.response?.data?.message || "Database update failed");
    }
  };

  if (!position) {
    return (
      <div className="auth-shell">
        <div className="auth-form-panel" style={{ flex: "1 1 100%" }}>
          <p className="signup-subtitle">Detecting your location...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-shell">
      <div className="auth-brand-panel">
        <img className="auth-brand-logo" src="/House of Tutor.png" alt="Logo" />
        <h1 className="auth-brand-title">Pin Your Location</h1>
        <p className="auth-brand-subtitle">
          Tap on the map to set your location — this helps us match you with nearby tutors or students.
        </p>
      </div>

      <div className="auth-form-panel">
        <div className="auth-form-card signup-card" style={{ maxWidth: "520px" }}>
          <h2 className="signup-title">Pin Your Location</h2>
          <p className="signup-subtitle">Search for your address or tap the map to drop your pin</p>

          <div className="location-search">
            <div className="signup-input-group">
              <input
                className="signup-input"
                type="text"
                placeholder="Search your area or address..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              />
              <button type="button" className="location-search-btn" onClick={handleSearch} disabled={searching}>
                {searching ? "..." : "Search"}
              </button>
            </div>
            {searchMsg && <p className="location-search-msg">{searchMsg}</p>}
            {results.length > 0 && (
              <ul className="location-search-results">
                {results.map((r) => (
                  <li key={r.place_id} onClick={() => handlePickResult(r)}>
                    {r.display_name}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="location-map-box">
            <MapContainer
              center={[position.lat, position.lng]}
              zoom={15}
              style={{ height: "320px", width: "100%", borderRadius: "12px" }}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              />
              <RecenterMap position={position} />
              <LocationMarker />
            </MapContainer>
          </div>

          <div className="coords-display">
            <p>Latitude: {position.lat.toFixed(6)}</p>
            <p>Longitude: {position.lng.toFixed(6)}</p>
          </div>

          <button className="signup-btn" onClick={handleConfirmLocation}>
            Confirm &amp; Save Location
          </button>
        </div>
      </div>
    </div>
  );
}

export default PinLocation;