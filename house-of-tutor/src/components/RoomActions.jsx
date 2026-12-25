// [FRIEND-B1: Edit / delete venue]
import React, { useState } from "react";
import api, { errorText } from "./friendApi";
import { confirmDialog } from "./notifier";

function RoomActions({ room, onChanged }) {
  const [form, setForm] = useState(null);

  const save = async (e) => {
    e.preventDefault();
    try {
      const res = await api.put(`/Admin/update-lt-room/${room.ltRoomId}`, {
        roomName: form.roomName,
        capacity: Number(form.capacity),
      });
      alert(res.data.message);
      setForm(null);
      onChanged();
    } catch (error) {
      alert(errorText(error, "Failed to update the venue."));
    }
  };

  const remove = async () => {
    if (!await confirmDialog(`Delete ${room.roomName}?`)) return;
    try {
      const res = await api.delete(`/Admin/delete-lt-room/${room.ltRoomId}`);
      alert(res.data.message);
      onChanged();
    } catch (error) {
      alert(errorText(error, "Failed to delete the venue."));
    }
  };

  return (
    <>
      <div className="tdc-actions">
        <button className="tdc-btn tdc-btn-outline" onClick={() => setForm({ roomName: room.roomName, capacity: room.capacity })}>Edit</button>
        <button className="tdc-btn tdc-btn-outline" onClick={remove}>Delete</button>
      </div>
      {form && (
        <div className="td-modal-overlay" onClick={() => setForm(null)}>
          <form className="td-modal-box" onClick={(e) => e.stopPropagation()} onSubmit={save}>
            <h3 className="td-modal-title">Edit venue</h3>
            <label className="td-modal-label">Venue name</label>
            <input className="td-modal-input" required value={form.roomName} onChange={(e) => setForm({ ...form, roomName: e.target.value })} />
            <label className="td-modal-label">Capacity</label>
            <input className="td-modal-input" type="number" min="1" required value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} />
            <div className="td-modal-actions">
              <button type="button" className="td-cancel-btn" onClick={() => setForm(null)}>Cancel</button>
              <button type="submit" className="td-save-btn">Save</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}

export default RoomActions;
