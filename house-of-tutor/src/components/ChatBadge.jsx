// [FRIEND-B8] unread message count beside the Chat menu item
import React, { useEffect, useState } from "react";
import api from "./friendApi";

function ChatBadge() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const load = () => api.get("/Chat/unread-count").then((res) => setCount(res.data.count)).catch(() => {});
    load();
    const timer = setInterval(load, 30000);
    return () => clearInterval(timer);
  }, []);

  return count > 0 ? <span className="tdc-count" style={{ marginLeft: 8 }}>{count}</span> : null;
}

export default ChatBadge;
