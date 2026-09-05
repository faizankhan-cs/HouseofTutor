import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { API_LOGIN } from "../../assets/config"; 
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import "../../App.css";

// Marker Icon Fix (Standard Leaflet icons don't work well with React/Vite/Webpack)
const DefaultIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

function PinLocation() {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Teacher ya Student signup se aayi hui ID pakarna
  const userId = location.state?.userId; 

  // Initial State: Null rakha hai taake loading check kar sakein
  const [position, setPosition] = useState(null);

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

  if (!position) return <div className="location-container">Detecting your location...</div>;

  return (
    <div className="location-container">
      <div className="location-card">
        <div className="location-logo">
          <img src="/House of Tutor.png" alt="Logo" />
        </div>

        <h2 className="signup-title">Pin Your Teaching Location</h2>

        <div className="location-map-box">
          <MapContainer
            center={[position.lat, position.lng]}
            zoom={15}
            style={{ height: "300px", width: "100%", borderRadius: "8px" }} 
          >
            <TileLayer 
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />
            <LocationMarker />
          </MapContainer>
        </div>

        <div className="coords-display">
          <p>Latitude: {position.lat.toFixed(6)}</p>
          <p>Longitude: {position.lng.toFixed(6)}</p>
        </div>

        <button className="signup-btn" onClick={handleConfirmLocation}>
          Confirm & Save Location
        </button>
      </div>
    </div>
  );
}

export default PinLocation;