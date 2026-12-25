// [GROUPFEE] tutor ends a study group: preview of each member's fee, then bill
import React, { useEffect, useState } from "react";
import api, { errorText } from "./friendApi";

const money = (v) => "Rs. " + Number(v || 0).toLocaleString("en-PK", { maximumFractionDigits: 2 });
const key = (d) => d.kind + d.id;

function EndGroupModal({ group, onClose, onEnded }) {
  const [preview, setPreview] = useState(null);
  const [choices, setChoices] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get(`/GroupFee/tutor/${group.studyGroupId}/preview`)
      .then((res) => setPreview(res.data))
      .catch((error) => { alert(errorText(error, "Unable to load the group fees.")); onClose(); });
  }, [group.studyGroupId]); // eslint-disable-line react-hooks/exhaustive-deps

  const end = async () => {
    if (preview.disputed.some((d) => choices[key(d)] === undefined))
      return alert("Choose Charge or Waive for every disputed record.");
    if (!window.confirm(`End ${group.groupName}? Fees are billed and no more classes can be marked.`)) return;
    try {
      setSaving(true);
      const res = await api.post(`/GroupFee/tutor/${group.studyGroupId}/end`, {
        decisions: preview.disputed.map((d) => ({ kind: d.kind, id: d.id, charge: choices[key(d)] })),
      });
      alert(res.data.message);
      onEnded();
    } catch (error) {
      alert(errorText(error, "Unable to end the group."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="custom-modal-overlay" onClick={() => !saving && onClose()}>
      <div className="custom-modal" onClick={(e) => e.stopPropagation()}>
        <h3 className="scl-modal-title">End group · {group.groupName}</h3>
        {!preview ? (
          <p className="scl-modal-subtitle">Loading...</p>
        ) : (
          <>
            <p className="scl-modal-subtitle">Each session's price is split between the students who attended it.</p>
            {preview.students.length === 0 ? (
              <p className="scl-modal-subtitle">There are no unbilled sessions.</p>
            ) : (
              <div className="tdc-table-wrap">
                <table className="tdc-table">
                  <thead><tr><th>Student</th><th>Sessions</th><th>Fee</th></tr></thead>
                  <tbody>
                    {preview.students.map((s) => (
                      <tr key={s.studentId}><td>{s.student}</td><td>{s.sessions}</td><td className="tdc-nowrap">{money(s.amount)}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {preview.disputed.length > 0 && (
              <>
                <p className="td-modal-label">Disputed by the student (not included above)</p>
                {preview.disputed.map((d) => (
                  <div key={key(d)}>
                    <label className="td-modal-label">{d.student} · {d.date} {d.time} · {money(d.amount)}</label>
                    <select
                      className="td-modal-input"
                      value={choices[key(d)] === undefined ? "" : choices[key(d)] ? "charge" : "waive"}
                      onChange={(e) => setChoices({ ...choices, [key(d)]: e.target.value ? e.target.value === "charge" : undefined })}
                    >
                      <option value="">Choose...</option>
                      <option value="charge">Charge</option>
                      <option value="waive">Waive</option>
                    </select>
                  </div>
                ))}
              </>
            )}
          </>
        )}
        <div className="td-modal-actions">
          <button className="td-save-btn" onClick={end} disabled={!preview || saving}>{saving ? "Ending..." : "End group"}</button>
          <button className="td-cancel-btn" onClick={onClose} disabled={saving}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

export default EndGroupModal;
