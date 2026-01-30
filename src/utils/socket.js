const app = require("../app");

function getIO(){
    return app.get("io");
}

module.exports = { getIO }