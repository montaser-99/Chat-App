import React, { useState, useRef, useEffect } from "react";
import Axios from "../utils/Axios";
import VoiceRecorder from "./VoiceRecorder";
import { FaPaperclip, FaPaperPlane } from "react-icons/fa";

export default function ChatInput({ selectedChat, messages, setMessages, currentUser, socket }) {
  const [messageText, setMessageText] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const typingDebounceRef = useRef(null);

  if (!selectedChat) return null;

  const { type, data } = selectedChat;
  const isUser = type === "user";
  const chatId = data._id;

  useEffect(() => {
    return () => {
      if (imagePreview) try { URL.revokeObjectURL(imagePreview); } catch {}
    };
  }, [imagePreview]);

  const handleTypingInput = (text) => {
    setMessageText(text);
    if (!socket || !selectedChat) return;

    clearTimeout(typingDebounceRef.current);
    typingDebounceRef.current = setTimeout(() => {
      if (isUser) socket.emit("typing", { to: chatId });
      else socket.emit("groupTyping", { groupId: chatId });
    }, 250);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (imagePreview) try { URL.revokeObjectURL(imagePreview); } catch {}
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
    e.target.value = null;
  };

  const handleRemoveImage = () => {
    if (imagePreview) try { URL.revokeObjectURL(imagePreview); } catch {}
    setImageFile(null);
    setImagePreview(null);
  };

  const handleSend = async () => {
    if (!messageText.trim() && !imageFile) return;

    const formData = new FormData();
    if (isUser) formData.append("receiverId", chatId);
    else formData.append("groupId", chatId);
    formData.append("text", messageText || "");
    if (imageFile) formData.append("image", imageFile);

    try {
      const url = isUser ? "/api/message/send" : `/api/group/message/${chatId}`;
      const res = await Axios.post(url, formData, { headers: { "Content-Type": "multipart/form-data" } });

      setMessageText("");
      setImageFile(null);
      setImagePreview(null);

      if (res.data?.message) setMessages(prev => [...prev, res.data.message]);
    } catch (err) { console.log(err); }
  };

  const isBlocked = isUser && currentUser.blockedUsers?.includes(chatId);

  return (
    <div className="mt-4 flex flex-col gap-2 w-full">
      {imagePreview && (
        <div className="relative w-32 h-20 rounded-md overflow-hidden self-start">
          <img
            src={imagePreview}
            alt="preview"
            className="object-cover w-full h-full rounded-md border border-gray-700"
          />
          <button
            onClick={handleRemoveImage}
            aria-label="Remove image"
            className="absolute -top-2 -right-2 bg-gray-800 text-white rounded-full w-6 h-6 flex items-center justify-center shadow-md hover:bg-gray-700"
          >
            ✖
          </button>
        </div>
      )}

      <div className="flex items-center gap-2 w-full">
        <input
          type="text"
          placeholder={isBlocked ? "You cannot message this user" : "Type a message..."}
          value={messageText}
          onChange={(e) => handleTypingInput(e.target.value)}
          className="flex-1 border border-gray-600 bg-gray-900 text-white px-4 py-3 rounded-full outline-none focus:border-blue-500"
          disabled={isBlocked}
        />

        <input
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          className="hidden"
          id="fileInput"
          disabled={isBlocked}
        />
        <label
          htmlFor="fileInput"
          className={`p-3 rounded-full cursor-pointer text-white ${isBlocked ? "bg-gray-600 cursor-not-allowed" : "bg-gray-700 hover:bg-gray-600"}`}
        >
          <FaPaperclip />
        </label>

        {(messageText.trim() || imageFile) ? (
          <button
            onClick={handleSend}
            disabled={isBlocked || (!messageText.trim() && !imageFile)}
            className="p-3 rounded-full bg-blue-600 hover:bg-blue-700 text-white transition"
          >
            <FaPaperPlane />
          </button>
        ) : (
          !isBlocked && (
            <VoiceRecorder
              socket={socket}
              chatId={chatId}
              isUser={isUser}
              onSendVoice={async (mp3Blob, duration) => {
                const formData = new FormData();
                if (isUser) formData.append("receiverId", chatId);
                else formData.append("groupId", chatId);
                formData.append("voice", mp3Blob);
                formData.append("voiceDuration", duration);

                const url = isUser ? "/api/message/send" : `/api/group/message/${chatId}`;
                try {
                  const res = await Axios.post(url, formData, { headers: { "Content-Type": "multipart/form-data" } });
                  if (res.data?.message) setMessages(prev => [...prev, res.data.message]);
                } catch (err) { console.log(err); }
              }}
            />
          )
        )}
      </div>
    </div>
  );
}
