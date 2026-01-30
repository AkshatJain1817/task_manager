let io= null

function setIo (inInstance){
    io = inInstance
}

function getIo(){
    return io
}

module.exports = { setIo, getIo }