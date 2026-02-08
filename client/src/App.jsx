// src/App.jsx
import { Outlet } from "react-router-dom";
import { SocketProvider } from "./context/SocketContext.jsx";

function App() {
  return (
    <SocketProvider>
      <Outlet />
    </SocketProvider>
  );
}

export default App;
