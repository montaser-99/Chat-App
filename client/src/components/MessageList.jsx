import React, { useRef, useEffect, useMemo } from "react";

export default function MessagesList({ messages = [], currentUser, allUsers = [] }) {
  const messagesEndRef = useRef(null);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Sort messages by creation date
  const sortedMessages = useMemo(
    () => [...messages].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)),
    [messages]
  );


  const isMessageSentByMe = (msg) => {
    if (!currentUser?._id) return false;
    const senderId = msg.senderId?._id || msg.senderId;
    return senderId?.toString() === currentUser._id.toString();
  };

  
  const getSenderName = (msg) => {
    if (msg.senderId?.fullName) return msg.senderId.fullName;
    if (typeof msg.senderId === "string") {
      const user = allUsers.find(u => u._id === msg.senderId);
      if (user) return user.fullName;
    }
    return "Unknown";
  };

  const getAvatar = (msg) => {
    if (msg.senderId?.avatar) return msg.senderId.avatar;
    if (msg.senderId?.fullName) {
      const initials = msg.senderId.fullName
        .split(" ")
        .map(n => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();
      return (
        <div className="w-8 h-8 rounded-full bg-gray-500 text-white flex items-center justify-center text-sm font-semibold">
          {initials}
        </div>
      );
    }
    return <div className="w-8 h-8 rounded-full bg-gray-500" />;
  };

  if (!currentUser?._id) return null;

  return (
    <div className="flex-1 overflow-y-auto flex flex-col gap-3 pr-1">
      {sortedMessages.map(msg => {
        const sentByMe = isMessageSentByMe(msg);

        return (
          <div
            key={msg._id || `${msg.senderId}_${msg.createdAt}`}
            className={`flex w-full ${sentByMe ? "justify-end" : "justify-start"}`}
          >
           
            {!sentByMe && (
              <div className="mr-2 flex-shrink-0">
                {msg.senderId?.avatar ? (
                  <img
                    src={msg.senderId.avatar}
                    alt="avatar"
                    className="w-8 h-8 rounded-full object-cover"
                  />
                ) : getAvatar(msg)}
              </div>
            )}

            <div
              className={`px-4 py-2 rounded-2xl max-w-xs shadow-md break-words ${
                sentByMe
                  ? "bg-blue-600 text-white"
                  : "bg-gray-700 text-white/90 border border-gray-600"
              }`}
            >
            
              {!sentByMe && (
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold">{getSenderName(msg)}</span>
                  <span className="text-xs text-gray-300 ml-2">
                    {new Date(msg.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              )}

       
              {msg.image && (
                <img
                  src={msg.image}
                  alt="sent"
                  className="mb-2 rounded-lg max-h-48 object-cover"
                />
              )}
              {msg.text && <span className="break-words">{msg.text}</span>}
              {msg.voice && <audio controls src={msg.voice} className="mt-1 w-full"></audio>}

        
              {sentByMe && (
                <div className="text-xs mt-1 text-gray-300 text-right">
                  {new Date(msg.createdAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </div>
              )}
            </div>
          </div>
        );
      })}
      <div ref={messagesEndRef} />
    </div>
  );
}
