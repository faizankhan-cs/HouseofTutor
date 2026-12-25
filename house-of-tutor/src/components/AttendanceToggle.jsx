// [MARYAM-M3] Present / Absent / Late / Excused buttons.
// value: true (Present) | false (Absent) | "Late" | "Excused"
import React from "react";

const options = [[true, "P", "Present"], [false, "A", "Absent"], ["Late", "L", "Late"], ["Excused", "E", "Excused"]];

export const toMark = (value) => ({
  present: value === true || value === "Late",
  status: typeof value === "string" ? value : null,
});

function AttendanceToggle({ value, onChange }) {
  return (
    <div className="td-toggle-group">
      {options.map(([v, letter, title]) => (
        <button
          key={letter}
          type="button"
          title={title}
          className={`td-toggle-btn ${value === v ? "td-toggle-active" : ""}`}
          onClick={() => onChange(v)}
        >
          {letter}
        </button>
      ))}
    </div>
  );
}

export default AttendanceToggle;
