const authService = require("./auth.service")

async function register(req, res, next) {
    try{
        const user = await authService.register(req.body);
        res.status(201).json({user});
    }catch(err){
        next (err);
    }
}

async function login (req, res, next){
    try{
        const data = await authService.login (req.body);
        res.json(data)
    }catch(err){
        res.status(401).json({message: "Invalid email or password"});
    }
}

module.exports = {
    register,
    login,
};