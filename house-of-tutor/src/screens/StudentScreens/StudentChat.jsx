// [FRIEND-B8]
import React from "react";
import StudentLayout from "../../components/StudentLayout";
import ChatScreen from "../../components/ChatScreen";

function StudentChat({ onNavigate }) {
  return (
    <StudentLayout currentScreen="studentchat" onNavigate={onNavigate}>
      <ChatScreen />
    </StudentLayout>
  );
}

export default StudentChat;
