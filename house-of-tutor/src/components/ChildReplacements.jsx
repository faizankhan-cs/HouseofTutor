// [MARYAM-M7] parent: a child's tutor replacement requests
import React, { useEffect, useState } from "react";
import ReplacementTable from "./ReplacementTable";
import api from "./friendApi";

function ChildReplacements({ studentId }) {
  const [list, setList] = useState([]);

  useEffect(() => {
    setList([]);
    api.get(`/TutorReplacement/parent/child/${studentId}`)
      .then((res) => setList(res.data))
      .catch((error) => console.error("Replacement load error:", error));
  }, [studentId]);

  if (!list.length) return null;
  return (
    <div className="bku-section">
      <div className="bku-section-head"><h3 className="bku-section-title">Tutor replacement requests</h3></div>
      <ReplacementTable rows={list} />
    </div>
  );
}

export default ChildReplacements;
