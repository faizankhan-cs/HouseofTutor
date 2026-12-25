// [MARYAM-M4] student / tutor: complain about a specific person you have had classes with
import React, { useEffect, useState } from "react";
import api, { errorText } from "./friendApi";

function ComplaintForm({ onSent }) {
  const [people, setPeople] = useState([]);
  const [reasons, setReasons] = useState([]);
  const [form, setForm] = useState({ accusedUserId: "", relatedRequestId: "", reason: "", otherReason: "", message: "" });
  const [saving, setSaving] = useState(false);
  const set = (changes) => setForm((f) => ({ ...f, ...changes }));

  useEffect(() => {
    api.get("/Complaint/eligible-people")
      .then((res) => { setPeople(res.data.people); setReasons(res.data.reasons); })
      .catch((error) => console.error("Complaint people error:", error));
  }, []);

  const person = people.find((p) => String(p.userId) === form.accusedUserId);
  const ready = person && form.reason && form.message.trim() && (form.reason !== "Other" || form.otherReason.trim());

  const send = async () => {
    try {
      setSaving(true);
      const res = await api.post("/Complaint", {
        ...form,
        accusedUserId: Number(form.accusedUserId),
        relatedRequestId: form.relatedRequestId ? Number(form.relatedRequestId) : null,
      });
      alert(res.data?.message || "Complaint sent.");
      set({ accusedUserId: "", relatedRequestId: "", reason: "", otherReason: "", message: "" });
      onSent();
    } catch (error) {
      alert(errorText(error, "Failed to send the complaint."));
    } finally {
      setSaving(false);
    }
  };

  if (people.length === 0) return <p className="tas2-muted">You can file a complaint once you have had a class with someone.</p>;

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", marginBottom: 16 }}>
      <select className="td-modal-input" style={{ flex: "1 1 200px" }} value={form.accusedUserId}
        onChange={(e) => set({ accusedUserId: e.target.value, relatedRequestId: "" })}>
        <option value="">Against whom?</option>
        {people.map((p) => <option key={p.userId} value={p.userId}>{p.name}</option>)}
      </select>
      <select className="td-modal-input" style={{ flex: "1 1 200px" }} value={form.reason} onChange={(e) => set({ reason: e.target.value })}>
        <option value="">Reason</option>
        {reasons.map((r) => <option key={r}>{r}</option>)}
      </select>
      <select className="td-modal-input" style={{ flex: "1 1 240px" }} value={form.relatedRequestId} disabled={!person}
        onChange={(e) => set({ relatedRequestId: e.target.value })}>
        <option value="">Class (optional)</option>
        {person?.classes.map((c) => <option key={c.requestId} value={c.requestId}>{c.label}</option>)}
      </select>
      {form.reason === "Other" && (
        <input className="td-modal-input" style={{ flex: "1 1 200px" }} placeholder="Other reason" maxLength={200}
          value={form.otherReason} onChange={(e) => set({ otherReason: e.target.value })} />
      )}
      <input className="td-modal-input" style={{ flex: "3 1 320px" }} placeholder="Describe the problem" maxLength={1000}
        value={form.message} onChange={(e) => set({ message: e.target.value })} />
      <button className="td-save-btn" disabled={saving || !ready} onClick={send}>
        {saving ? "Sending..." : "Send complaint"}
      </button>
    </div>
  );
}

export default ComplaintForm;
