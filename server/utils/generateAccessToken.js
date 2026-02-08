import jwt from "jsonwebtoken"

export const generateAccessToken=(id)=>{
    const token=jwt.sign({id},process.env.ACCESS_TOKEN_SECRET,{expiresIn:"1h"})
    return token

}  