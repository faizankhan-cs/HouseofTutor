// Tracks which booking decisions (accepted / rejected / expired) the student
// has already looked at, so the bell only counts new ones. Stored per user in
// localStorage; the backend needs no extra table.

const storageKey = () => {
  let id = "me";
  try {
    const u = JSON.parse(localStorage.getItem("userData") || "null");
    id = u?.userId || u?.studentId || "me";
  } catch {
    /* ignore */
  }
  return `seenBookingUpdates_${id}`;
};

// [TASK-13: Make-up class] make-up classes have no status, they are keyed by their request id
export const updateKey = (u) =>
  u.key ? u.key : // [TASK-15] warnings carry their own key
  u.status ? `${u.requestGroupId}:${u.status}` : `makeup:${u.requestId}`;

export const getSeenUpdates = () => {
  try {
    const list = JSON.parse(localStorage.getItem(storageKey()) || "[]");
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
};

// [TASK-15: Low attendance] one notification per course and percentage
export const lowAttendanceWarnings = (report) =>
  (report?.byCourse || [])
    .filter((c) => c.lowAttendance)
    .map((c) => ({ ...c, key: `low:${c.courseId}:${c.percent}` }));

export const markUpdatesSeen = (updates) => {
  const keys = new Set([...getSeenUpdates(), ...updates.map(updateKey)]);
  localStorage.setItem(storageKey(), JSON.stringify([...keys].slice(-200)));
};
