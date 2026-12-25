// Find Tutor advanced filter rules
export const NO_FILTERS = { rating: "", minFee: "", maxFee: "", experience: "", distance: "", qualification: "", lab: false };

export const countFilters = (f) => Object.values(f).filter((v) => v !== "" && v !== false).length;

export const matchesFilters = (tutor, f) =>
  (f.rating === "" || (tutor.average_rating || 0) >= Number(f.rating)) &&
  (f.minFee === "" || Number(tutor.hourly_rate) >= Number(f.minFee)) &&
  (f.maxFee === "" || Number(tutor.hourly_rate) <= Number(f.maxFee)) &&
  (f.experience === "" || (tutor.experience || 0) >= Number(f.experience)) &&
  (f.distance === "" || tutor.distance == null || tutor.distance <= Number(f.distance)) &&
  (f.qualification === "" || (tutor.qualification || "").toLowerCase().includes(f.qualification.trim().toLowerCase())) &&
  (!f.lab || tutor.lab_completed === true);

