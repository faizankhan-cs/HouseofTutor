// =============================================================
//  CENTRAL API CONFIGURATION
// =============================================================

// For Next.js (Web) + Backend running on same PC:
const IP_ADDRESS = 'localhost';
const PORT = '5000';
export const SERVER_BASE = `http://localhost:5000`;
export const API_LOGIN = `${SERVER_BASE}/api/Auth`; // Controller ka naam Auth hai
export const API_STUDENT = `${SERVER_BASE}/api/Student`;
export const API_TUTOR = `${SERVER_BASE}/api/Tutor`;