const http = require("http");
const app = require("./app");
const initSockets = require("./sockets");
const { setIo } = require("./sockets/socketStore");

const PORT = process.env.PORT || 4000;

const server = http.createServer(app);
const io = initSockets(server);

setIo(io);

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});