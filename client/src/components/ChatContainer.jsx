import React, { useState, useEffect, useCallback } from "react";
import ChatHeader from "./ChatHeader.jsx";
import MessagesList from "./MessageList.jsx";
import ChatInput from "./ChatInput.jsx";
import Axios from "../utils/Axios";

export default function ChatContainer({ selectedChat, toggleSidebar, socket, currentUser, users }) {
  const [messages, setMessages] = useState([]);
  const [typingUsers, setTypingUsers] = useState({});
  const [onlineUsers, setOnlineUsers] = useState([]);

  useEffect(() => {
    let mounted = true;
    const fetchMessages = async () => {
      if (!selectedChat) {
        setMessages([]);
        return;
      }
      const { type, data } = selectedChat;
      try {
        const url = type === "user"
          ? `/api/message/${data._id}`
          : `/api/group/${data._id}/messages`;
        const res = await Axios.get(url);
        if (!mounted) return;
        setMessages(res.data?.data?.messages || []);
      } catch (err) {
        console.error("ChatContainer fetchMessages:", err);
        setMessages([]);
      }
    };
    fetchMessages();
    return () => { mounted = false; };
  }, [selectedChat]);

  useEffect(() => {
    if (!socket || !currentUser || !selectedChat) return;
    const myId = currentUser._id?.toString();
    const chatId = selectedChat.data._id?.toString();
    const isUser = selectedChat.type === "user";

    const handleNewMessage = (msg) => {
      const matches = isUser
        ? ((msg.senderId?._id?.toString() === chatId && msg.receiverId?.toString() === myId) ||
          (msg.senderId?._id?.toString() === myId && msg.receiverId?.toString() === chatId))
        : msg.groupId?.toString() === chatId;
      if (!matches) return;
      setMessages(prev => prev.find(m => m._id === msg._id) ? prev : [...prev, msg]);
    };

    const handleTyping = (data) => {
      if (isUser) {
        if (data.from?.toString() !== chatId) return;
        setTypingUsers(prev => ({ ...prev, [data.from]: true }));
        setTimeout(() => setTypingUsers(prev => ({ ...prev, [data.from]: false })), 1200);
      } else {
        if (data.groupId?.toString() !== chatId) return;
        setTypingUsers(prev => ({ ...prev, [data.from]: true }));
        setTimeout(() => setTypingUsers(prev => ({ ...prev, [data.from]: false })), 1200);
      }
    };

    const handleMessageSeen = (msg) => {
      setMessages(prev => prev.map(m => (m._id === msg._id ? { ...m, seen: true } : m)));
    };

    const handleOnlineUsers = (list) => {
      if (!Array.isArray(list)) return;
      setOnlineUsers(list);
    };

    socket.on("newMessage", handleNewMessage);
    socket.on("newGroupMessage", handleNewMessage);
    socket.on("typing", handleTyping);
    socket.on("groupTyping", handleTyping);
    socket.on("messageSeen", handleMessageSeen);
    socket.on("onlineUsers", handleOnlineUsers);

    socket.on("groupUpdated", (group) => {
      if (selectedChat.type === "group" && selectedChat.data._id === group._id) {
        setSelectedChat(prev => ({ ...prev, data: group }));
      }
    });

    socket.on("groupDeleted", (groupId) => {
      if (selectedChat.type === "group" && selectedChat.data._id === groupId) {
        setMessages([]);
      }
    });

    socket.on("addedToGroup", (group) => {
      setSelectedChat({ type: "group", data: group });
    });

    return () => {
      socket.off("newMessage", handleNewMessage);
      socket.off("newGroupMessage", handleNewMessage);
      socket.off("typing", handleTyping);
      socket.off("groupTyping", handleTyping);
      socket.off("messageSeen", handleMessageSeen);
      socket.off("onlineUsers", handleOnlineUsers);
    };
  }, [socket, selectedChat, currentUser]);

  const addMessageIfNotExist = useCallback((msg) => {
    setMessages(prev => prev.find(m => m._id === msg._id) ? prev : [...prev, msg]);
  }, []);

  if (!selectedChat) return (
    <div className="flex-1 flex items-center justify-center text-gray-400 text-lg">
      Select a chat to start messaging
    </div>
  );

  return (
    <div className="flex-1 flex flex-col justify-between relative p-4 md:p-6 bg-gray-800/20 backdrop-blur-lg border-x border-gray-700">
      <ChatHeader
        selectedChat={selectedChat}
        typingUsers={typingUsers}
        isOnline={onlineUsers.includes?.(selectedChat.data._id)}
        toggleSidebar={() => {}}
        currentUser={currentUser}
        users={[...users]} 
        onGroupUpdated={(g) => {
          setSelectedChat(prev => ({ ...prev, data: g }));
        }}
      />

      <MessagesList
        messages={messages}
        currentUser={currentUser}
      />

      <ChatInput
        selectedChat={selectedChat}
        messages={messages}
        setMessages={setMessages}
        currentUser={currentUser}
        socket={socket}
        addMessageIfNotExist={addMessageIfNotExist}
      />
    </div>
  );
}
