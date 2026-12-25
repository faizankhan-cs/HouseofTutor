// [TASK-11: Course topics] NEW COMPONENT
// "Topic covered" field of the attendance windows.
// - Course has topics added by the admin -> checklist, the tutor ticks one or more.
// - Course has no topics yet            -> old free-text box (attendance is never blocked).
import React from "react";

function TopicField({ topics, picked, setPicked, text, setText, covered = [] }) {
  const toggle = (t) =>
    setPicked(picked.includes(t) ? picked.filter((x) => x !== t) : [...picked, t]);

  if (!topics || topics.length === 0) {
    return (
      <>
        <label className="td-modal-label">Topic covered</label>
        <input
          className="td-modal-input"
          type="text"
          maxLength={300}
          placeholder="No topics added by the admin for this course yet - type the topic"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </>
    );
  }

  return (
    <>
      <label className="td-modal-label">Topics covered (select one or more)</label>
      <div className="topic-list">
        {topics.map((t) => (
          <label key={t} className={`topic-item ${picked.includes(t) ? "topic-item-on" : ""}`}>
            <input type="checkbox" checked={picked.includes(t)} onChange={() => toggle(t)} />
            <span>{t} {covered.includes(t) && <em className="tas2-muted">(covered)</em>}</span> {/* [MESAM] */}
          </label>
        ))}
      </div>
    </>
  );
}

// Turns the saved text "A, B" back into the ticked topics of the list.
export const pickedFromSaved = (topics, saved) => {
  const parts = (saved || "").split(",").map((x) => x.trim());
  return (topics || []).filter((t) => parts.includes(t));
};

export default TopicField;