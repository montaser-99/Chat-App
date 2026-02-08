import React, { createContext, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";
import Axios from "../utils/Axios";

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);

  const fetchAccessToken = async () => {
    try {
      const res = await Axios.get("/api/user/refresh", { withCredentials: true });
      if (res.data?.success) return res.data.accessToken;
      return null;
    } catch (err) {
      console.log("Error refreshing token:", err.message);
      return null;
    }
  };

  useEffect(() => {
    const initSocket = async () => {
      const user = JSON.parse(localStorage.getItem("userinfo"));
      if (!user?._id) return;

      let accessToken = localStorage.getItem("accessToken");
      if (!accessToken) {
        accessToken = await fetchAccessToken();
        if (!accessToken) return;
        localStorage.setItem("accessToken", accessToken);
      }

      const newSocket = io("http://localhost:5000", {
        auth: { token: accessToken },
        transports: ["websocket"],
        autoConnect: true,
      });

      newSocket.on("connect", () => console.log("Connected:", newSocket.id));
      newSocket.on("disconnect", async (reason) => {
        console.log("Disconnected:", reason);
        if (["io server disconnect", "ping timeout"].includes(reason)) {
          const newToken = await fetchAccessToken();
          if (newToken) {
            localStorage.setItem("accessToken", newToken);
            newSocket.io.opts.auth = { token: newToken };
            newSocket.connect();

          }
        }
      });

      setSocket(newSocket);
    };

    initSocket();
  }, []);

  return <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>;
};

export const useSocket = () => useContext(SocketContext);
