import React, { useState, useRef } from "react";
import { FaMicrophone, FaStop } from "react-icons/fa";

export default function VoiceRecorder({ onSendVoice }) {
  const [recording, setRecording] = useState(false);
  const [loading, setLoading] = useState(false);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      chunksRef.current = [];
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorder.ondataavailable = (e) => chunksRef.current.push(e.data);
      mediaRecorder.start();
      mediaRecorderRef.current = mediaRecorder;
      setRecording(true);
    } catch (err) { console.log("Error accessing mic:", err); }
  };

  const stopRecording = async () => {
    return new Promise((resolve) => {
      const recorder = mediaRecorderRef.current;
      if (!recorder) return;
      recorder.onstop = () => resolve(new Blob(chunksRef.current, { type: "audio/webm" }));
      recorder.stop();
      setRecording(false);
    });
  };

  const handleSend = async () => {
    setLoading(true);
    const audioBlob = await stopRecording();
    const duration = Math.round(audioBlob.size / 1000);
    onSendVoice(audioBlob, duration);
    setLoading(false);
  };

  return (
    <div className="flex items-center gap-2 md:gap-4">
      {!recording ? (
        <button
          className="bg-green-500 text-white p-4 rounded-full hover:bg-green-600 transition md:p-3"
          onMouseDown={startRecording}
          onMouseUp={handleSend}
        >
          <FaMicrophone size={20} />
        </button>
      ) : (
        <div className="flex items-center gap-2">
          <div className="animate-pulse text-red-400 font-semibold">● Recording...</div>
          <button
            className="bg-red-600 text-white p-3 rounded-full hover:bg-red-700 transition"
            onMouseUp={handleSend}
          >
            <FaStop size={16} />
          </button>
        </div>
      )}
      {loading && <span className="text-gray-200">Uploading...</span>}
    </div>
  );
}
