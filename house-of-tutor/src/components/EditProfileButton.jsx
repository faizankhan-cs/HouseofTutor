// [FRIEND-B1: Edit profile] used by the student and tutor profile pages
import React, { useState } from "react";
import api, { errorText } from "./friendApi";
import LocationPicker from "./LocationPicker";

const BASE_FIELDS = [
  ["fullName", "Full name", "full_name"],
  ["phone", "Phone number", "phone"],
  ["cnic", "CNIC", "cnic"],
];

const EXTRA_FIELDS = {
  Student: [
    ["location", "City / location", "location"],
    ["latitude", "Latitude", "latitude"],
    ["longitude", "Longitude", "longitude"],
  ],
  Tutor: [
    ["qualification", "Qualification", "qualification"],
    ["experience", "Experience (years)", "experience"],
  ],
};

// only Visiting tutors have these (same as signup)
const VISITING_FIELDS = [
  ["location", "City / location", "location"],
  ["latitude", "Latitude", "latitude"],
  ["longitude", "Longitude", "longitude"],
  ["radius", "Teaching radius (km)", "radius"],
];

const NUMBERS = ["latitude", "longitude", "experience", "radius"];

function EditProfileButton({ role }) {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [visiting, setVisiting] = useState(false);
  const fieldsFor = (isVisiting) => [...BASE_FIELDS, ...EXTRA_FIELDS[role], ...(isVisiting ? VISITING_FIELDS : [])];
  const fields = fieldsFor(visiting);
  // latitude/longitude are chosen on the map, not typed
  const inputs = fields.filter(([key]) => key !== "latitude" && key !== "longitude");
  const showMap = fields.some(([key]) => key === "latitude");

  const open = async () => {
    try {
      const { data } = await api.get(`/${role}/my-profile`);
      const isVisiting = data.teaching_mode === "Visiting";
      setVisiting(isVisiting);
      setForm(Object.fromEntries(fieldsFor(isVisiting).map(([key, , from]) => [key, data[from] ?? ""])));
    } catch (error) {
      alert(errorText(error, "Failed to load your profile."));
    }
  };

  const save = async (e) => {
    e.preventDefault();
    const body = Object.fromEntries(
      Object.entries(form).map(([key, value]) =>
        [key, NUMBERS.includes(key) ? (value === "" ? null : Number(value)) : value])
    );
    try {
      setSaving(true);
      const res = await api.put(`/${role}/edit-profile`, body);
      alert(res.data.message);
      window.location.reload();
    } catch (error) {
      alert(errorText(error, "Failed to update your profile."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <button className="td-save-btn" onClick={open}>Edit profile</button>
      {form && (
        <div className="td-modal-overlay" onClick={() => !saving && setForm(null)}>
          <form className="td-modal-box td-modal-wide" onClick={(e) => e.stopPropagation()} onSubmit={save}>
            <h3 className="td-modal-title">Edit profile</h3>
            <div className="admin-modal-two-col">
              {inputs.map(([key, label]) => (
                <div key={key}>
                  <label className="td-modal-label">{label}</label>
                  <input
                    className="td-modal-input"
                    type={NUMBERS.includes(key) ? "number" : "text"}
                    step="any"
                    required={key === "fullName" || key === "phone"}
                    value={form[key]}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  />
                </div>
              ))}
            </div>
            {showMap && (
              <LocationPicker
                latitude={form.latitude}
                longitude={form.longitude}
                onPick={(latitude, longitude) => setForm((current) => ({ ...current, latitude, longitude }))}
              />
            )}
            <div className="td-modal-actions">
              <button type="button" className="td-cancel-btn" onClick={() => setForm(null)} disabled={saving}>Cancel</button>
              <button type="submit" className="td-save-btn" disabled={saving}>{saving ? "Saving..." : "Save"}</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}

export default EditProfileButton;
