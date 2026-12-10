import { io } from "socket.io-client";

//connect react to backend
const socket = io(import.meta.env.VITE_SOCKET_URL, {
    withCredentials: true

});

export default socket;