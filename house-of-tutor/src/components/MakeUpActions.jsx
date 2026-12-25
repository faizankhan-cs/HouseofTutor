// [FRIEND-B6] room and cancel for a booked make-up class
import React, { useState } from "react";
import api, { errorText } from "./friendApi";
import { confirmDialog } from "./notifier";

function MakeUpActions({ item, onChanged }) {
  const [rooms, setRooms] = useState(null);
  const [roomId, setRoomId] = useState("");
  const target = item.studyGroupId
    ? { studyGroupId: item.studyGroupId }
    : { studentId: item.studentId, courseId: item.courseId };

  const run = async (request, after) => {
    try {
      const res = await request();
      after(res.data);
    } catch (error) {
      alert(errorText(error, "Something went wrong."));
    }
  };

  const openRooms = () =>
    run(() => api.get("/MakeUp/rooms", { params: target }), (data) => {
      setRooms(data.rooms);
      setRoomId(data.currentRoomId || "");
    });

  const saveRoom = () =>
    run(() => api.post("/MakeUp/room", { ...target, ltRoomId: Number(roomId) }), (data) => {
      alert(data.message);
      setRooms(null);
    });

  const cancel = async () => {
    if (!await confirmDialog("Cancel this make-up class?")) return;
    run(() => api.post("/MakeUp/cancel", target), (data) => {
      alert(data.message);
      onChanged();
    });
  };

  return (
    <div className="tdc-actions">
      {rooms === null ? (
        <button className="tdc-btn tdc-btn-outline" onClick={openRooms}>Room</button>
      ) : (
        <>
          <select className="tas2-input" value={roomId} onChange={(e) => setRoomId(e.target.value)}>
            <option value="">{rooms.length ? "Select room" : "No free room"}</option>
            {rooms.map((r) => <option key={r.ltRoomId} value={r.ltRoomId}>{r.roomName} ({r.capacity})</option>)}
          </select>
          <button className="tdc-btn tdc-btn-primary" disabled={!roomId} onClick={saveRoom}>Save</button>
        </>
      )}
      <button className="tdc-btn tdc-btn-danger" onClick={cancel}>Cancel class</button>
    </div>
  );
}

export default MakeUpActions;
