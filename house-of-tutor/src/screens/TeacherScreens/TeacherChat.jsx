// [FRIEND-B8]
import React from "react";
import TeacherLayout from "../../components/TeacherLayout";
import ChatScreen from "../../components/ChatScreen";

function TeacherChat({ onNavigate }) {
  return (
    <TeacherLayout currentScreen="teacherchat" onNavigate={onNavigate}>
      <ChatScreen />
    </TeacherLayout>
  );
}

export default TeacherChat;
