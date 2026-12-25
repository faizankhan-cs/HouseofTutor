// [MARYAM-M7] pick a tutor who can take over the remaining classes
import React, { useEffect, useState } from "react";
import api, { errorText } from "./friendApi";

function TutorChoice({ path, value, onChange, emptyLabel = "Select a tutor" }) {
  const [list, setList] = useState(null);

  useEffect(() => {
    setList(null);
    api.get(path).then((res) => setList(res.data)).catch((error) => { alert(errorText(error, "Could not load tutors.")); setList([]); });
  }, [path]);

  return (
    <>
      <select className="td-modal-input" value={value} disabled={!list} onChange={(e) => onChange(e.target.value)}>
        <option value="">{list ? emptyLabel : "Loading tutors..."}</option>
        {(list || []).map((t, i) => (
          <option key={t.tutorId} value={t.tutorId}>
            {i === 0 ? "Best match: " : ""}{t.name} — Rs {t.rate}/hr{t.urgent ? " (urgent, double fee)" : ""}
            {t.rating ? `, rated ${t.rating}` : ""}{t.distance != null ? `, ${t.distance} km` : ""}
          </option>
        ))}
      </select>
      {list?.length === 0 && <p className="tas2-muted">No other tutor is free at all the remaining class times.</p>}
    </>
  );
}

export default TutorChoice;
