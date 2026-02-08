import React, { useState, useEffect } from "react";
import Axios from "../utils/Axios";

export default function BlockButton({ userId }) {
  const [isBlocked, setIsBlocked] = useState(false);


  useEffect(() => {
    const currentUser = JSON.parse(localStorage.getItem("userinfo"));
    if (currentUser?.blockedUsers) {
      setIsBlocked(currentUser.blockedUsers.includes(userId));
    }
  }, [userId]);

  const handleToggleBlock = async () => {
    try {
      const res = await Axios.put(`/api/user/block/${userId}`);
      if (res.data.success) {
        setIsBlocked((prev) => !prev);

   
        const currentUser = JSON.parse(localStorage.getItem("userinfo"));
        if (!currentUser) return;

        if (!isBlocked) {
          currentUser.blockedUsers = [...(currentUser.blockedUsers || []), userId];
          alert("You have blocked this user");
        } else {
          currentUser.blockedUsers = (currentUser.blockedUsers || []).filter(id => id !== userId);
          alert("You have unblocked this user");
        }

        localStorage.setItem("userinfo", JSON.stringify(currentUser));
      }
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <button
      onClick={handleToggleBlock}
      className={`px-4 py-2 rounded transition ${
        isBlocked ? "bg-red-600 text-white hover:bg-red-700" : "bg-gray-700 text-white hover:bg-gray-600"
      }`}
    >
      {isBlocked ? "Unblock" : "Block"}
    </button>
  );
}
