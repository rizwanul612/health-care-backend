import { JwtPayload, SignOptions } from "jsonwebtoken";
import { jwtUtils } from "./jwtcreateverifydecode";
import { envVers } from "../../config/env";
import { CookieUtils } from "./cookie";
import { Response } from "express";

//jwtUtils: 1sr. create jwtToken jwt.sign(payload , secret, {expiresin})
//jwtUtils: 2nd. verify  jwt.verify(token,secret); secret dia verify ay secret ti amader website er naki onno kono web er?
//jwtUtils: 3rd: jwt.decode(token);token er user info encripted theke decode kore dey


// access token create: (payload:user details)->{ create jwtToken jwt.sign(payload , secret, {expiresin}) } 
// refresh token create:(payload:user details)->{ create jwtToken jwt.sign(payload , secret, {expiresin}) } 

// setCookie=(res,key,value,options)=>{ res.cookie(key,value,options)}
// getCookie=(req,key)=>{req.cookies[key]};
// clarCookie=(res,key,value,options)=>{res.clearCookie(key, oprions);

// setAccessTokenIntoCookie=(res,token/payload)=>{ setCookie(res,'accessToken',token,{httpOnly:true, secure:true,sameSite:"none",path:'/', maxAge:60 * 60 * 24 * 1000,})
// setRefreshTokenIntoCookie=(res,token/payload)=>{ setCookie(res,'refreshToken',token,{...})}
// setRefreshTokenIntoCookie=(res,token/payload)=>{ setCookie(res,"better-auth.session_token",token,{...})}


//create Access Token
const getAccessToken=(payload:JwtPayload)=>{
    const accessToken =jwtUtils.createJwtToken(payload,envVers.ACCESS_TOKEN_SECRET,{expiresIn:envVers.ACCESS_TOKEN_EXPIRE_IN} as SignOptions);
    return accessToken;
}
//create Refresh token
const getRefreshToken=(payload:JwtPayload)=>{
    const refressToken =jwtUtils.createJwtToken(payload,envVers.REFRESH_TOKEN_SECRET,{expiresIn:envVers.REFRESH_TOKEN_EXPIRE_IN} as SignOptions);
    return refressToken;
}


const setAccessTokenIntoCookie=(res:Response,token:string)=>{
    CookieUtils.setCookie(res,'accessToken',token,{
        httpOnly:true,
        secure:true,
        sameSite:"none",
        path:'/',
        maxAge:60 * 60 * 24 * 1000,
    })
}
const setRefreshTokenIntoCookie=(res:Response,token:string)=>{
    CookieUtils.setCookie(res,'refreshToken',token,{
        httpOnly:true,
        secure:true,
        sameSite:"none",
        path:'/',
        maxAge:60 * 60 * 24 * 1000*7,
    })
}

const setBetterAuthSessionCookies=(res:Response,token:string)=>{
    CookieUtils.setCookie(res,"better-auth.session_token",token,{
        httpOnly:true,
        secure:true,
        sameSite:"none",
        path:'/',
        maxAge:60 * 60 * 24 * 1000
    })
}

export const acccessRefreshTokenUtils ={
    getAccessToken,
    getRefreshToken,
    setAccessTokenIntoCookie,
    setRefreshTokenIntoCookie,
    setBetterAuthSessionCookies
}