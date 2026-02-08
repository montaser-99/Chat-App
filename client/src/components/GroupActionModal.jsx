import React, { useState, useEffect } from "react";
import Axios from "../utils/Axios";
import {
  FaUserPlus,
  FaUserMinus,
  FaCrown,
  FaTrash,
  FaSignOutAlt,
  FaTimes
} from "react-icons/fa";

export default function GroupActionsModal({
  isOpen,
  onClose,
  group,
  currentUser,
  users,
  onGroupUpdated
}) {
  const [selectedUser, setSelectedUser] = useState("");
  const [members, setMembers] = useState([]);

  useEffect(() => {
    if (group) setMembers(group.members || []);
  }, [group]);

  if (!isOpen || !group) return null;

  const isAdmin = group.admin?._id === currentUser._id;
  const availableUsers = users.filter(
    u => !members.find(m => m._id === u._id)
  );

  const handleAddMember = async () => {
    if (!selectedUser) return;
    try {
      const res = await Axios.put(`/api/group/add/${group._id}`, {
        userId: selectedUser
      });
      if (res.data?.success) {
        setMembers(res.data.group.members);
        onGroupUpdated(res.data.group);
        setSelectedUser("");
      }
    } catch (err) {
      console.log(err);
    }
  };

  const handleRemoveMember = async (userId) => {
    try {
      const res = await Axios.put(`/api/group/remove/${group._id}`, { userId });
      if (res.data?.success) {
        setMembers(res.data.group.members);
        onGroupUpdated(res.data.group);
      }
    } catch (err) {
      console.log(err);
    }
  };

  const handleLeaveGroup = async () => {
    try {
      const res = await Axios.post(`/api/group/leave/${group._id}`);
      if (res.data?.success) {
        onGroupUpdated(null);
        onClose();
      }
    } catch (err) {
      console.log(err);
    }
  };

  const handleDeleteGroup = async () => {
    if (!window.confirm("Delete group permanently?")) return;
    try {
      const res = await Axios.delete(`/api/group/delete/${group._id}`);
      if (res.data?.success) {
        onGroupUpdated(null);
        onClose();
      }
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center px-3">
      <div className="bg-gray-900 w-full max-w-md rounded-2xl shadow-xl text-white flex flex-col overflow-hidden">

        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-gray-700">
          <h3 className="text-lg font-semibold truncate">
            {group.name}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <FaTimes size={18} />
          </button>
        </div>

        <div className="p-4 flex flex-col gap-4">

          
          {isAdmin && (
            <div className="flex gap-2">
              <select
                className="flex-1 bg-gray-800 rounded-lg px-3 py-2 outline-none"
                value={selectedUser}
                onChange={(e) => setSelectedUser(e.target.value)}
              >
                <option value="">Add member...</option>
                {availableUsers.map(u => (
                  <option key={u._id} value={u._id}>
                    {u.fullName}
                  </option>
                ))}
              </select>

              <button
                onClick={handleAddMember}
                disabled={!selectedUser}
                className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 px-4 rounded-lg flex items-center gap-2"
              >
                <FaUserPlus /> Add
              </button>
            </div>
          )}

          <div className="border border-gray-700 rounded-xl max-h-56 overflow-y-auto">
            {members.map(m => (
              <div
                key={m._id}
                className="flex justify-between items-center px-4 py-2 border-b border-gray-700 last:border-0"
              >
                <div className="flex items-center gap-2">
                  <span>{m.fullName}</span>
                  {m._id === group.admin?._id && (
                    <FaCrown className="text-yellow-400" title="Admin" />
                  )}
                </div>

                {isAdmin && m._id !== group.admin?._id && (
                  <button
                    onClick={() => handleRemoveMember(m._id)}
                    className="text-red-500 hover:text-red-600"
                    title="Remove"
                  >
                    <FaUserMinus />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

       
        <div className="p-4 border-t border-gray-700 flex flex-col gap-2">
          <button
            onClick={handleLeaveGroup}
            className="w-full bg-yellow-600 hover:bg-yellow-700 py-2 rounded-xl flex justify-center items-center gap-2"
          >
            <FaSignOutAlt /> Leave Group
          </button>

          {isAdmin && (
            <button
              onClick={handleDeleteGroup}
              className="w-full bg-red-600 hover:bg-red-700 py-2 rounded-xl flex justify-center items-center gap-2"
            >
              <FaTrash /> Delete Group
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
