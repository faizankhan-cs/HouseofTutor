// [FRIEND-B8] live chat between a student and their tutors
import React, { useCallback, useEffect, useRef, useState } from "react";
import * as signalR from "@microsoft/signalr";
import api, { errorText } from "./friendApi";
import { SERVER_BASE } from "../assets/config";

// the server stores UTC without a zone mark
const when = (d) => new Date(/[zZ+]/.test(d) ? d : `${d}Z`).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });

function ChatScreen() {
  const [people, setPeople] = useState([]);
  const [current, setCurrent] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [connection, setConnection] = useState(null);
  const bottom = useRef(null);
  const otherId = current?.otherUserId;

  const loadPeople = useCallback(() => {
    api.get("/Chat/conversations")
      .then((res) => setPeople(res.data.conversations))
      .catch((error) => console.error("Chat error:", error));
  }, []);

  const loadMessages = useCallback(() => {
    if (!otherId) return;
    api.get(`/Chat/messages/${otherId}`)
      .then((res) => setMessages(res.data.messages))
      .then(loadPeople)
      .catch((error) => console.error("Chat error:", error));
  }, [otherId, loadPeople]);

  useEffect(() => {
    loadPeople();
    const hub = new signalR.HubConnectionBuilder()
      .withUrl(`${SERVER_BASE}/hubs/chat`, { accessTokenFactory: () => localStorage.getItem("token"), withCredentials: false })
      .withAutomaticReconnect()
      .build();
    hub.start().then(() => setConnection(hub)).catch((error) => console.error("Chat connection:", error));
    return () => {
      hub.stop();
    };
  }, [loadPeople]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  useEffect(() => {
    if (!connection || !otherId) return undefined;
    const onMessage = (m) => {
      if (m.senderUserId === otherId || m.receiverUserId === otherId) loadMessages();
    };
    connection.on("NewMessage", onMessage);
    connection.invoke("JoinConversation", otherId).catch((error) => console.error("Join chat:", error));
    return () => {
      connection.off("NewMessage", onMessage);
      connection.invoke("LeaveConversation", otherId).catch(() => {});
    };
  }, [connection, otherId, loadMessages]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "nearest" });
  }, [messages]);

  const send = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    try {
      await api.post("/Chat/messages", { otherUserId: otherId, messageText: text.trim() });
      setText("");
      loadMessages();
    } catch (error) {
      alert(errorText(error, "Failed to send."));
    }
  };

  return (
    <>
      <div className="tdc-header">
        <div>
          <h2 className="tdc-title">Chat</h2>
          <p className="tdc-subtitle">Messages with the people you have classes with</p>
        </div>
      </div>
      <div style={{ display: "flex", gap: 16, alignItems: "stretch", height: "65vh" }}>
        <div className="tdc-table-wrap" style={{ width: 280, overflowY: "auto", margin: 0 }}>
          {people.length === 0 && <p style={{ padding: 12 }}>No one to chat with yet.</p>}
          {people.map((p) => (
            <div key={p.otherUserId} onClick={() => { setMessages([]); setCurrent(p); }}
              style={{ padding: 12, cursor: "pointer", borderBottom: "1px solid #eee", background: p.otherUserId === otherId ? "#eef2ff" : undefined }}>
              <strong>{p.otherName}</strong>{p.unreadCount > 0 && <span className="tdc-count" style={{ marginLeft: 8 }}>{p.unreadCount}</span>}
              <div className="tas2-muted">{p.subjects.join(", ")}</div>
              <div className="tas2-muted" style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{p.lastMessage}</div>
            </div>
          ))}
        </div>
        <div className="tdc-table-wrap" style={{ flex: 1, display: "flex", flexDirection: "column", margin: 0, padding: 12 }}>
          {!current ? <p className="tas2-muted">Pick a person on the left.</p> : (
            <>
              <strong>{current.otherName}</strong>
              <div style={{ flex: 1, overflowY: "auto", margin: "8px 0" }}>
                {messages.map((m) => {
                  const mine = m.receiverUserId === otherId;
                  return (
                    <div key={m.messageId} style={{ display: "flex", justifyContent: mine ? "flex-end" : "flex-start", marginBottom: 6 }}>
                      <div style={{ maxWidth: "70%", padding: "8px 12px", borderRadius: 10, background: mine ? "#e0e7ff" : "#f3f4f6", textAlign: "left", overflowWrap: "anywhere" }}>
                        {m.messageText}
                        <div className="tas2-muted" style={{ fontSize: 11 }}>{when(m.sentAt)}{mine && m.isRead ? " · read" : ""}</div>
                      </div>
                    </div>
                  );
                })}
                <div ref={bottom} />
              </div>
              <form onSubmit={send} style={{ display: "flex", gap: 8 }}>
                <input className="tas2-input" style={{ flex: 1 }} maxLength={2000} placeholder="Write a message" value={text} onChange={(e) => setText(e.target.value)} />
                <button className="tdc-btn tdc-btn-primary" type="submit" disabled={!text.trim()}>Send</button>
              </form>
            </>
          )}
        </div>
      </div>
    </>
  );
}

export default ChatScreen;
