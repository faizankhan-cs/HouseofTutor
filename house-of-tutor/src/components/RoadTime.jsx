// [FRIEND-B9] "12 min · 4.3 km by road" under a tutor
import React, { useEffect, useState } from "react";
import api from "./friendApi";

function RoadTime({ tutorId }) {
  const [time, setTime] = useState(null);

  useEffect(() => {
    let live = true;
    api.get("/Student/travel-times", { params: { tutorIds: tutorId }, paramsSerializer: { indexes: null } })
      .then((res) => live && setTime(res.data.times[0] || null))
      .catch((error) => console.error("Travel time error:", error));
    return () => {
      live = false;
    };
  }, [tutorId]);

  if (!time || time.minutes == null) return <span className="tas2-muted">—</span>;
  return <span className="tas2-muted">{time.minutes} min{time.distanceKm != null ? ` · ${time.distanceKm} km` : ""} by road</span>;
}

export default RoadTime;
