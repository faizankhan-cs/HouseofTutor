import React from "react";
import { Navigate, useParams } from "react-router-dom";

// The child section now opens on the Profile page (with the child sidebar).
// Kept so any old /parent-child-detail/:id link still lands in the right place.
function ParentChildDetail() {
  const { studentId } = useParams();
  return <Navigate to={`/parent-child-profile/${studentId}`} replace />;
}

export default ParentChildDetail;
