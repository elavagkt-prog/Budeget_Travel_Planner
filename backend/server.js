import dns from "node:dns";
dns.setServers(["8.8.8.8", "8.8.4.4"]);
import "dotenv/config";
import { createServer } from "node:http";
import { Server } from "socket.io";
import { SocketAddress } from "node:net";
import socketAuth from "./middleware/socketAuth.js";

import app from "./app.js";
import connectDB from "./config/db.js";

const PORT = process.env.PORT || 5000;
//create HTTP server
const server = createServer(app);

//Attach Socket.IO to the HTTP server
const io = new Server(server, {
    cors: {
        origin: [
            "http://localhost:5173",
            "http://localhost:5174"
        ],
        credentials: true
    }
});

//check JWT before allowing connection
io.use(socketAuth);

//When frontend connects
io.on("connection", (socket) => {
    console.log("User connected:",socket.id);

    //When frontend disconnects
    socket.on("disconnect",() => {
        console.log("User disconnected");
    });
});

//start backend

async function startServer() {
    await connectDB();
    

    server.listen(PORT,()=>{
       console.log(`Server is running on port ${PORT}`);
    });
}
startServer();