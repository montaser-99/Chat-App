import React, { useState, useEffect } from "react";
import Axios from "../utils/Axios";

export default function CreateGroupModal({ isOpen, onClose, currentUser, users, onGroupCreated }) {
  const [groupName, setGroupName] = useState("");
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [loading, setLoading] = useState(false);

  const toggleMember = (userId) => {
    setSelectedMembers(prev => 
      prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
    );
  };

  const handleCreateGroup = async () => {
    if (!groupName.trim()) return alert("Group name is required");
    setLoading(true);

    try {
      const res = await Axios.post("/api/group/create", {
        name: groupName,
        members: selectedMembers
      });

      if (res.data?.success) {
        alert("Group created successfully");
        onGroupCreated(res.data.group); 
        setGroupName("");
        setSelectedMembers([]);
        onClose();
      }
    } catch (err) {
      console.log(err);
      alert("Failed to create group");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-gray-900 text-white p-6 rounded-lg w-96">
        <h2 className="text-lg font-bold mb-4">Create New Group</h2>

        <input
          type="text"
          placeholder="Group Name"
          value={groupName}
          onChange={(e) => setGroupName(e.target.value)}
          className="w-full mb-4 p-2 rounded bg-gray-800 text-white outline-none"
        />

        <div className="mb-4 max-h-60 overflow-y-auto border border-gray-700 p-2 rounded">
          <p className="font-semibold mb-2">Select Members:</p>
          {users.filter(u => u._id !== currentUser._id).map(u => (
            <label key={u._id} className="flex items-center gap-2 mb-1 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedMembers.includes(u._id)}
                onChange={() => toggleMember(u._id)}
                className="accent-blue-500"
              />
              {u.fullName}
            </label>
          ))}
        </div>

        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded bg-gray-700 hover:bg-gray-600"
          >
            Cancel
          </button>
          <button
            onClick={handleCreateGroup}
            disabled={loading}
            className="px-4 py-2 rounded bg-blue-600 hover:bg-blue-700"
          >
            {loading ? "Creating..." : "Create"}
          </button>
        </div>
      </div>
    </div>
  );
}
