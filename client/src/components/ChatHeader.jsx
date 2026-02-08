
import React, { useState } from "react";
import BlockButton from "./BlockButton.jsx";
import GroupActionsModal from "./GroupActionModal.jsx";

export default function ChatHeader({ selectedChat, typingUsers = {}, isOnline = false, toggleSidebar, currentUser, users, onGroupUpdated }) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  if (!selectedChat) return null;

  const { type, data } = selectedChat;
  const isUser = type === "user";

  return (
    <>
      <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-700">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-blue-700 flex items-center justify-center text-white font-bold text-lg">
            {data.fullName?.[0] || data.name?.[0] || "U"}
          </div>
          <div>
            <h3 className="text-white text-lg font-semibold">{data.fullName || data.name}</h3>
            <p className={`text-xs font-medium ${isOnline ? "text-green-400" : "text-gray-400"}`}>
              {typingUsers[data._id] ? "Typing..." : isOnline ? "Online" : "Offline"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isUser && <BlockButton userId={data._id} />}
          {!isUser && (
            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-gray-700 hover:bg-gray-600 px-3 py-2 rounded"
            >
              ⋮
            </button>
          )}
          <button onClick={toggleSidebar} className="text-white md:hidden px-3 py-2 bg-gray-700 rounded-lg hover:bg-gray-600">☰</button>
        </div>
      </div>

      <GroupActionsModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        group={data}
        currentUser={currentUser}
        users={users}
        onGroupUpdated={onGroupUpdated}
      />
    </>
  );
}
