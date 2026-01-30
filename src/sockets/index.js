const {Server}= require("socket.io");
const jwt = require("jsonwebtoken");
const { JWT_SECRET } = require("../config/jwt");
const {query} = require("../db");

function initSockets(httpServer){
    const io = new Server(httpServer, {
        cors: {
            origin: "*",
        },
    })

    io.use((socket, next)=>{
        try{
            const token = socket.handshake.auth.token;
            const payload = jwt.verify(token, JWT_SECRET)
            socket.userId = payload.userId;
            next();
        }catch{
            next(new Error("Unauthorized"));
        }
    })

    io.on("connection", async (socket)=>{
        console.log("User connected:", socket.userId);

        socket.join(`user:${socket.userId}`)

        try{
            const result = await query(
                `
                SELECT task_id
                FORM task_members
                WHERE user_id = $1
                `,
                [userId]
            )

            result.rows.forEach((row)=>{
                socket.join(`task:${row.task_id}`);
            })

            console.log(
                `User ${userId} joined ${result.rowCount} task rooms`
            )
        }catch(err){
            console.error(
                `Error fetching tasks for user ${userId}:`,
                err
            );
        }

        socket.on("disconnect", ()=>{
            console.log("User disconnected:", socket.userId);
        });
    })

    return io;
}

module.exports = initSockets;