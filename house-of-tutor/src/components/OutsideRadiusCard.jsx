// [MARYAM-M6] visiting tutor: also teach outside the normal radius at double fee
import React, { useState } from "react";
import api, { errorText } from "./friendApi";

function OutsideRadiusCard({ accepts, maximum }) {
  const [accept, setAccept] = useState(accepts);
  const [km, setKm] = useState(maximum ?? "");
  const [saving, setSaving] = useState(false);

  const save = async () => {
    try {
      setSaving(true);
      const res = await api.put("/Tutor/outside-radius-setting", { accept, maximumRadius: accept ? Number(km) : null });
      alert(res.data.message);
    } catch (error) {
      alert(errorText(error, "Failed to save."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="tsp-card">
      <h3 className="tsp-section">Urgent classes outside my radius</h3>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
        <label>
          <input type="checkbox" checked={accept} onChange={(e) => setAccept(e.target.checked)} /> I also teach outside my radius (double fee)
        </label>
        {accept && (
          <input type="number" className="td-modal-input" style={{ maxWidth: 220 }} placeholder="Maximum radius (km)"
            value={km} onChange={(e) => setKm(e.target.value)} />
        )}
        <button className="td-save-btn" disabled={saving || (accept && !km)} onClick={save}>{saving ? "Saving..." : "Save"}</button>
      </div>
    </section>
  );
}

export default OutsideRadiusCard;
