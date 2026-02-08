import React, { useState, useEffect } from "react";
import Axios from "../utils/Axios";
import CreateGroupModal from "./CreateGroupModal.jsx";

export default function SideBar({
  socket,
  setSelectedChat,
  selectedChat,
  open,
  onClose,
  users,
  setUsers,
  currentUser,
}) {
  const [groups, setGroups] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [unseenMessages, setUnseenMessages] = useState({});
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Fetch users
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await Axios.get("/api/message/users");
        if (res.data?.success) setUsers(res.data.data.users || []);
      } catch (err) {
        console.log(err);
      }
    };
    fetchUsers();
  }, []);

  // Fetch groups
  useEffect(() => {
    const fetchGroups = async () => {
      try {
        const res = await Axios.get("/api/group/my-groups");
        if (res.data?.success) setGroups(res.data.groups || []);
      } catch (err) {
        console.log(err);
      }
    };
    fetchGroups();
  }, []);

  // Socket listeners
  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (msg) => {
      const senderId = msg.senderId?._id || msg.senderId;
      const id = senderId.toString();

      
      if (selectedChat?.type === "user" && selectedChat?.data?._id === id) return;

      setUnseenMessages((prev) => ({
        ...prev,
        [id]: (prev[id] || 0) + 1,
      }));
    };

    const handleNewGroupMessage = (msg) => {
      const groupId = msg.groupId.toString();

      if (selectedChat?.type === "group" && selectedChat?.data?._id === groupId) return;

      setUnseenMessages((prev) => ({
        ...prev,
        [groupId]: (prev[groupId] || 0) + 1,
      }));
    };

    socket.on("newMessage", handleNewMessage);
    socket.on("newGroupMessage", handleNewGroupMessage);
    socket.on("onlineUsers", setOnlineUsers);

    return () => {
      socket.off("newMessage", handleNewMessage);
      socket.off("newGroupMessage", handleNewGroupMessage);
      socket.off("onlineUsers", setOnlineUsers);
    };
  }, [socket, selectedChat]);

  // Handle click on user/group
  const handleClick = (item, type) => {
    const id = typeof item._id === "string" ? item._id : item._id.toString();
    setSelectedChat({ type, data: item });

    setUnseenMessages((prev) => ({ ...prev, [id]: 0 }));

    onClose();
  };

  return (
    <div
      className={`
        fixed md:static z-50
        w-72 h-full
        bg-gray-800 text-white p-4 overflow-y-auto
        transform transition-transform duration-300
        ${open ? "translate-x-0" : "-translate-x-full"}
        md:translate-x-0
      `}
    >
      <button className="md:hidden mb-4" onClick={onClose}>
        ✕
      </button>

      {/* Users */}
      <h3 className="font-bold mb-2">Users</h3>
      <div className="flex flex-col gap-2">
        {users.map((u) => {
          const id = u._id.toString();
          return (
            <button
              key={id}
              onClick={() => handleClick(u, "user")}
              className="p-2 rounded bg-gray-900 hover:bg-gray-700 flex justify-between items-center"
            >
              <span>{u.fullName}</span>
              <div className="flex items-center gap-1">
                {unseenMessages[id] > 0 && (
                  <span className="bg-red-600 px-2 rounded text-sm">
                    {unseenMessages[id]}
                  </span>
                )}
                {onlineUsers.includes(id) && (
                  <span className="text-green-400 text-xs">●</span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Groups */}
      <div className="flex justify-between items-center mt-6 mb-2">
        <h3 className="font-bold">Groups</h3>
        <button
          onClick={() => setIsModalOpen(true)}
          className="text-xs px-2 py-1 bg-blue-600 hover:bg-blue-700 rounded"
        >
          + Create
        </button>
      </div>

      <div className="flex flex-col gap-2">
        {groups.map((g) => {
          const id = g._id.toString();
          return (
            <button
              key={id}
              onClick={() => handleClick(g, "group")}
              className="p-2 rounded bg-gray-900 hover:bg-gray-700 flex justify-between"
            >
              <span>{g.name}</span>
              {unseenMessages[id] > 0 && (
                <span className="bg-red-600 px-2 rounded text-sm">
                  {unseenMessages[id]}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <CreateGroupModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        currentUser={currentUser}
        users={users}
        onGroupCreated={(g) => setGroups((prev) => [g, ...prev])}
      />
    </div>
  );
}
