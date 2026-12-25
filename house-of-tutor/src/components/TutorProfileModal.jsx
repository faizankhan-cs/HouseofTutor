// [FRIEND-B1: Tutor profile] with favourite button
import React, { useEffect, useState } from "react";
import api, { errorText } from "./friendApi";

function TutorProfileModal({ tutorId, courseId, onClose, onFavouriteChange }) {
  const [data, setData] = useState(null);
  const [favourite, setFavourite] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [profile, ids] = await Promise.all([
          api.get(`/Student/tutor-profile/${tutorId}`, { params: courseId ? { courseId } : {} }),
          api.get("/FavouriteTutor/favourite-ids"),
        ]);
        setData(profile.data);
        setFavourite(ids.data.tutorIds.includes(tutorId));
      } catch (error) {
        alert(errorText(error, "Failed to load the tutor profile."));
        onClose();
      }
    };
    load();
  }, [tutorId, courseId]);

  const toggleFavourite = async () => {
    try {
      setBusy(true);
      if (favourite) await api.delete(`/FavouriteTutor/remove/${tutorId}`);
      else await api.post("/FavouriteTutor/add", { tutorId });
      setFavourite(!favourite);
      onFavouriteChange?.();
    } catch (error) {
      alert(errorText(error, "Failed to update favourites."));
    } finally {
      setBusy(false);
    }
  };

  const tutor = data?.tutor;

  return (
    <div className="td-modal-overlay" onClick={onClose}>
      <div className="td-modal-box av-modal-box" onClick={(e) => e.stopPropagation()}>
        {!tutor ? (
          <p className="no-data">Loading...</p>
        ) : (
          <>
            <h3 className="td-modal-title">{tutor.tutorName}</h3>
            <p className="td-modal-subtitle">
              {[tutor.qualification, tutor.experience != null ? `${tutor.experience} years` : null, tutor.teachingMode, tutor.location]
                .filter(Boolean)
                .join(" · ")}
            </p>
            <p>
              <strong>Rating:</strong> {tutor.totalReviews ? `${tutor.averageRating} / 5 (${tutor.totalReviews} reviews)` : "No reviews yet"}
              {tutor.hourlyRate != null && <> &nbsp; <strong>Fee:</strong> Rs. {tutor.hourlyRate} / hour</>}
              {tutor.grade && <> &nbsp; <strong>Grade:</strong> {tutor.grade} ({tutor.verificationStatus})</>}
            </p>
            <p><strong>Subjects:</strong> {tutor.subjects.join(", ") || "None"}</p>
            {tutor.languages.length > 0 && <p><strong>Programming languages:</strong> {tutor.languages.join(", ")}</p>}

            {data.previousTeachers.length > 0 && (
              <>
                <label className="td-modal-label">Previous teachers</label>
                {data.previousTeachers.map((p, i) => (
                  <p key={i} className="tas2-muted">
                    {[p.teacherName, p.institute, p.studyYear, p.description].filter(Boolean).join(" · ")}
                  </p>
                ))}
              </>
            )}

            <label className="td-modal-label">Recent reviews</label>
            {data.reviews.length === 0 ? (
              <p className="tas2-muted">No written reviews yet.</p>
            ) : (
              data.reviews.map((r, i) => <p key={i}>★ {r.rating} — {r.comment}</p>)
            )}

            <div className="td-modal-actions">
              <button className="td-cancel-btn" onClick={onClose}>Close</button>
              <button className="td-save-btn" onClick={toggleFavourite} disabled={busy}>
                {favourite ? "Remove favourite" : "♥ Add to favourites"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default TutorProfileModal;
