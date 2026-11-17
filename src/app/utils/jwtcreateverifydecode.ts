import jwt,{ JwtPayload, SignOptions } from "jsonwebtoken"

// 1sr. create jwtToken jwt.sign(payload:user , secret, {expiresin})
//2nd. verify  jwt.verify(token,secret); secret dia verify ay secret ti amader website er naki onno kono web er?
//3rd: jwt.decode(token);token er user info encripted theke decode kore dey
const createJwtToken=(payload:JwtPayload,secret:string,{expiresIn}:SignOptions)=>{
   const token = jwt.sign(payload,secret,{expiresIn})
   return token
}
const verifyJwtToken=(token:string,secret:string)=>{
    try{
        const decoded = jwt.verify(token,secret) as JwtPayload;
        return {
            success:true,
            data:decoded
        }
        

    }
    catch(error:any){
        return{
          success:false,
          message:error.message,
          error
        }
          

    }

}
const decodeJwtToken=(token:string)=>{
     const decoded= jwt.decode(token) as JwtPayload
     return decoded;
}

export const jwtUtils={
    createJwtToken,
    verifyJwtToken,
    decodeJwtToken
}