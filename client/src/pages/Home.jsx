import React, { useState, useEffect } from "react";
import SideBar from "../components/SideBar.jsx";
import ChatContainer from "../components/ChatContainer.jsx";
import { useSocket } from "../context/SocketContext.jsx";

export default function Home() {
  const [selectedChat, setSelectedChat] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const socket = useSocket();
  const [users, setUsers] = useState([]);

  useEffect(() => {
    const stored = localStorage.getItem("userinfo");
    if (stored) setCurrentUser(JSON.parse(stored));
  }, []);

  return (
    <div className="w-full h-screen bg-gradient-to-br from-gray-800 to-gray-900">
      <div className="w-full h-full flex bg-gray-900 md:rounded-3xl overflow-hidden md:m-4 shadow-lg relative">

        {/* Sidebar */}
        <SideBar
          socket={socket}
          setSelectedChat={setSelectedChat}
          selectedChat={selectedChat}
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          users={users}
          setUsers={setUsers}
          currentUser={currentUser}
        />

        {/* Overlay (Mobile only) */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-40 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Chat */}
        <ChatContainer
          selectedChat={selectedChat}
          socket={socket}
          currentUser={currentUser}
          users={users}
        />

        {/* Open Sidebar Button (Mobile) */}
        {!sidebarOpen && (
          <button
            className="absolute top-4 left-4 bg-gray-700 text-white p-3 rounded-full z-50 md:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            ☰
          </button>
        )}
      </div>
    </div>
  );
}
