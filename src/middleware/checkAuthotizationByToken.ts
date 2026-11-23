import { NextFunction, Request, Response } from "express";
import { CookieUtils } from "../app/utils/cookie";
import { prisma } from "../app/lib/prisma";
import { Role, UserStatus } from "../generated/prisma/enums";
//import { AppError } from "../customErrorHandler/throwError";
import { jwtUtils } from "../app/utils/jwtcreateverifydecode";
import { envVers } from "../config/env";
import AppError from "../customErrorHandler/throwError";

export const checkAuth= (...authRoles:Role[])=>async(req:Request,res:Response,next:NextFunction)=>{
  try{
     //user login ki na check better-auth veryfy token &W authotization
     const sessionToken= CookieUtils.getCookie(req, "better-auth.session_token");
      if(!sessionToken){
        throw new Error('Unauthorized access! No Session token provided')
      }
      if(sessionToken){
        //jdi session token thake ,1st check DB te exist kore ki na,tai token e session token pathia dbo then
        //expires date e jeye dekhbo ajker date er che boro ki na?ajk date er che boro its a valid old session 
        const sessionExists= await prisma.session.findFirst({
            where:{
                token: sessionToken,
                expiresAt:{
                    gt:new Date(),
                }
            },
            include:{
                user:true,
            }
        })
        //jdi session exist kore user thake
  if(sessionExists && sessionExists.user){       
        const user= sessionExists.user;



        const now = new Date();
        const expiresAt= new Date(sessionExists.expiresAt)
        const createAt= new Date(sessionExists.createdAt)

        const sessionLifeTime= expiresAt.getTime() - createAt.getTime()
        const timeRemaining= expiresAt.getTime() - now.getTime();
        const percentRemining= (timeRemaining/sessionLifeTime)*100;

        
        if(percentRemining<20){
            res.setHeader('X-session-Refresh','true');//token expire hoye jatce it quicly do refresh othere wish you will be logout
            res.setHeader('X-session-Expires-At',expiresAt.toISOString()); //expire time
            res.setHeader('X-session-Time Remaining', timeRemaining.toString());
            console.log("session expiring soon")
        }

        if(user.status=== UserStatus.BLOCKED || user.status ===UserStatus.DELETED){
            throw new AppError(401,'Unauthorized access! User is not Active')
        }

        
        if(user.isDeleted){
            throw new AppError(401,'Unauthorized access! User is not Active')
        }
        if(authRoles.length> 0 && !authRoles.includes(user.role)){
            throw new AppError(401,'Unauthorized access! User is not Active')
        }
        //auth me find my self data from db sassion 
        // frontend theke req pathabo and db theke token get so,
      req.user={
        userId:user.id,
        role:user.role,
        email:user.email
      }
      ////.................
      }
     
        const accessToken= CookieUtils.getCookie(req, 'accessToken');
         if(!accessToken){
            throw new AppError(401,'AccessToken not found in cookies')
         }

      }  
// jwt accesstoken verification
          const accessToken= CookieUtils.getCookie(req, 'accessToken');
               if(!accessToken){
                  throw new AppError(401,'AccessToken not found in cookies')
               }
      
               const verifyToken= jwtUtils.verifyJwtToken(accessToken,envVers.ACCESS_TOKEN_SECRET);
               if(!verifyToken.success){
                  throw new AppError(401,'unauthorized Access! token did not verified by your secrec code');
               }
      
              if(authRoles.length > 0 && !authRoles.includes(verifyToken.data!.role as Role)){
                  throw new AppError(403,'Forbodden access! You do not have Permission')
              }
      
      
               next()

  }catch(error:any){
     next(error)
  }
}