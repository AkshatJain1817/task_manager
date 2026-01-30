const jwt =  require("jsonwebtoken");
const {query} = require("../../db");
const {hashPassword, comparePassword} = require("../../utils/hash");
const {JWT_SECRET, JWT_EXPIRES_IN} = require("../../config/jwt");

async function register({ email, password, name}){
    const passwordHash = await hashPassword(password);

    const result = await query(
        `
        INSERT INTO users (email, password_hash, name)
        VALUES ($1, $2, $3)
        RETURNING id, email, name
        `,
        [email, passwordHash, name]
    );

    return result.rows[0];
}

async function login({ email, password}){
    const result = await query(
        `SELECT * FROM users WHERE email = $1`,
        [email]
    );

    const user = result.rows[0];
    if(!user){
        throw new Error("Invalid email or password");
    }

    const token = jwt.sign(
        {userId: user.id},
        JWT_SECRET,
        {expiresIn: JWT_EXPIRES_IN}
    );

    return{
        token,
        user:{
            id: user.id,
            email: user.email,
            name: user.name,
        },
    };
}

module.exports = {
    register,
    login,
};