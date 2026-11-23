import status from "http-status";
//import { AppError } from "../../../customErrorHandler/throwError";
import { Role,User,UserStatus } from "../../../generated/prisma/browser";
import { IRequestUser } from "../../interfaces/requestUser.interface";
import { auth } from "../../lib/auth";
import { prisma } from "../../lib/prisma";
import { acccessRefreshTokenUtils } from "../../utils/accessrefreshtoken";
import { jwtUtils } from "../../utils/jwtcreateverifydecode";
import { envVers } from "../../../config/env";
import { JwtPayload } from "jsonwebtoken";
import { IChangePasswordPayload } from "./auth.interface";
import AppError from "../../../customErrorHandler/throwError";
//import { AppError } from "../../../customErrorHandler/throwError";
//import AppError from "../../../customErrorHandler/throwError";

interface IRegistrationPayload {
    name: string;
    email: string;
    password: string;
}

const registrationServicePatient= async (payload : IRegistrationPayload)=>{
    const {name,email,password}=payload;
   
    const data= await auth.api.signUpEmail({
        body: {
            name,
            email,
            password
        }
    });
    if (!data.user) {
        throw new Error("Patient registration failed");
    }



    try{
        const patient=await prisma.$transaction(async (tx) => {
        const user = await tx.patient.create({
            data: {
                userId: data.user.id,
                name: payload.name,
                email:payload.email,
                
            }
        });
      
        return user;
    });
//create access token
    const accessToken = acccessRefreshTokenUtils.getAccessToken({
    userId:data.user.id,
    role:data.user.role,
    name:data.user.name,
    email:data.user.email,
    status:data.user.status,
    isDeleted:data.user.isDeleted,
    emailVerified:data.user.emailVerified

})
//create refresh token
const refressToken = acccessRefreshTokenUtils.getRefreshToken({
    userId:data.user.id,
    role:data.user.role,
    name:data.user.name,
    email:data.user.email,
    status:data.user.status,
    isDeleted:data.user.isDeleted,
    emailVerified:data.user.emailVerified

})
return{
    ...data,
    accessToken,
    refressToken,
    patient,
}

    }catch(error){
        await prisma.user.delete({
            where:{
                id:data.user.id
            }
        })
        throw error;
        
    }

}


interface IloginUserPayload{
    email:string;
    password:string;
}
const loginUserservice=async (payloadr:IloginUserPayload)=>{
    const {email,password}=payloadr;
    const data = await auth.api.signInEmail({
          body:{
               email,
               password,
         }
   }) 
   if(data.user.status ===UserStatus.BLOCKED){
    throw new Error("User is Blocked")
   }
   if(data.user.isDeleted || data.user.status ===UserStatus.DELETED){
    throw new Error("User is Deleted")
   }

   

const accessToken = acccessRefreshTokenUtils.getAccessToken({
    userId:data.user.id,
    role:data.user.role,
    name:data.user.name,
    email:data.user.email,
    status:data.user.status,
    isDeleted:data.user.isDeleted,
    emailVerified:data.user.emailVerified

})
const refressToken = acccessRefreshTokenUtils.getRefreshToken({
    userId:data.user.id,
    role:data.user.role,
    name:data.user.name,
    email:data.user.email,
    status:data.user.status,
    isDeleted:data.user.isDeleted,
    emailVerified:data.user.emailVerified

})
return{
    ...data,
    accessToken,
    refressToken
}

}

const getMe=async (user:IRequestUser)=>{
    const isUserExists= await prisma.user.findUnique({
        where:{
            id:user.userId
        },
        include:{
            patient:true,
            doctor:{
                include:{
                    doctorSpecialty:true,
                     appointments:true,
                     reviews:true,
                     prescriptions:true
                }
            },
             admin: true
        }
    })

    if(!isUserExists){
        throw new AppError(401,"User not Found")
    }
    return isUserExists;
}

//new refresh token generate
//2nd Service ডাটাবেস ও সিক্রেট কী দিয়ে টোকেন দুটি ঠিক আছে কি না যাচাই করে।
const getNewToken = async (refreshToken : string, sessionToken : string) => {

    const isSessionTokenExists = await prisma.session.findUnique({
        where : {
            token : sessionToken,
        },
        include : {
            user : true,
        }
    })

    if(!isSessionTokenExists){
        throw new AppError(status.UNAUTHORIZED, "Invalid session token");
    }

    const verifiedRefreshToken = jwtUtils.verifyJwtToken(refreshToken, envVers.REFRESH_TOKEN_SECRET)


    if(!verifiedRefreshToken.success && verifiedRefreshToken.error){
        throw new AppError(status.UNAUTHORIZED, "Invalid refresh token");
    }

    //3rd সব ঠিক থাকলে Service নতুন টোকেন বানিয়ে ডাটাবেসে সেশনের সময় বাড়িয়ে দেয় এবং Controller-কে ফেরত দেয়।

    const data = verifiedRefreshToken.data as JwtPayload;

    const newAccessToken = acccessRefreshTokenUtils.getAccessToken({
        userId: data.userId,
        role: data.role,
        name: data.name,
        email: data.email,
        status: data.status,
        isDeleted: data.isDeleted,
        emailVerified: data.emailVerified,
    });

    const newRefreshToken = acccessRefreshTokenUtils.getRefreshToken({
        userId: data.userId,
        role: data.role,
        name: data.name,
        email: data.email,
        status: data.status,
        isDeleted: data.isDeleted,
        emailVerified: data.emailVerified,
    });

    const {token} = await prisma.session.update({
        where : {
            token : sessionToken
        },
        data : {
            token : sessionToken,
            expiresAt: new Date(Date.now() + 60 * 60 * 60 * 24 * 1000),
            updatedAt: new Date(),
        }
    })

    return {
        accessToken : newAccessToken,
        refreshToken : newRefreshToken,
        sessionToken : token,
    }

}

const changePassword = async (payload : IChangePasswordPayload, sessionToken : string) =>{
    const session = await auth.api.getSession({
        headers : new Headers({
            Authorization : `Bearer ${sessionToken}`
        })
    })

   


    if(!session){
        throw new AppError(status.UNAUTHORIZED, "Invalid session token");
    }

    const {currentPassword, newPassword} = payload;

    const result = await auth.api.changePassword({
        body :{
            currentPassword,
            newPassword,
            revokeOtherSessions: true,
        },
        headers : new Headers({
            Authorization : `Bearer ${sessionToken}`
        })
    })

    if(session.user.needPasswordChange){
        await prisma.user.update({
            where: {
                id: session.user.id,
            },
            data: {
                needPasswordChange: false,
            }
        })
    }
//generate access token
    const accessToken = acccessRefreshTokenUtils.getAccessToken({
        userId: session.user.id,
        role: session.user.role,
        name: session.user.name,
        email: session.user.email,
        status: session.user.status,
        isDeleted: session.user.isDeleted,
        emailVerified: session.user.emailVerified,
    });
//generate refresh token
    const refreshToken = acccessRefreshTokenUtils.getRefreshToken({
        userId: session.user.id,
        role: session.user.role,
        name: session.user.name,
        email: session.user.email,
        status: session.user.status,
        isDeleted: session.user.isDeleted,
        emailVerified: session.user.emailVerified,
    });
    

    return {
        ...result,
        accessToken,
        refreshToken,
    }
}

const logoutUser = async (sessionToken : string) => {
    const result = await auth.api.signOut({
        headers : new Headers({
            Authorization : `Bearer ${sessionToken}`
        })
    })

    return result;
}

const verifyEmail = async (email : string, otp : string) => {

    const result = await auth.api.verifyEmailOTP({
        body:{
            email,
            otp,
        }
    })

    if(result.status && !result.user.emailVerified){
        await prisma.user.update({
            where : {
                email,
            },
            data : {
                emailVerified: true,
            }
        })
    }
}

const forgetPassword = async (email : string) => {
    const isUserExist = await prisma.user.findUnique({
        where : {
            email,
        }
    })

    if(!isUserExist){
        throw new AppError(status.NOT_FOUND, "User not found");
    }

    if(!isUserExist.emailVerified){
        throw new AppError(status.BAD_REQUEST, "Email not verified");
    }

    if(isUserExist.isDeleted || isUserExist.status === UserStatus.DELETED){
        throw new AppError(status.NOT_FOUND, "User not found"); 
    }

    await auth.api.requestPasswordResetEmailOTP({
        body:{
            email,
        }
    })
}

const resetPassword = async (email : string, otp : string, newPassword : string) => {
    const isUserExist = await prisma.user.findUnique({
        where: {
            email,
        }
    })

    if (!isUserExist) {
        throw new AppError(status.NOT_FOUND, "User not found");
    }

    if (!isUserExist.emailVerified) {
        throw new AppError(status.BAD_REQUEST, "Email not verified");
    }

    if (isUserExist.isDeleted || isUserExist.status === UserStatus.DELETED) {
        throw new AppError(status.NOT_FOUND, "User not found");
    }

    await auth.api.resetPasswordEmailOTP({
        body:{
            email,
            otp,
            password : newPassword,
        }
    })

    if (isUserExist.needPasswordChange) {
        await prisma.user.update({
            where: {
                id: isUserExist.id,
            },
            data: {
                needPasswordChange: false,
            }
        })
    }

    await prisma.session.deleteMany({
        where:{
            userId : isUserExist.id,
        }
    })
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const googleLoginSuccess = async (session : Record<string, any>) =>{
    const isPatientExists = await prisma.patient.findUnique({
        where : {
            userId : session.user.id,
        }
    })

    if(!isPatientExists){
        await prisma.patient.create({
            data : {
                userId : session.user.id,
                name : session.user.name,
                email : session.user.email,
            }
        
        })
    }

    const accessToken = acccessRefreshTokenUtils.getAccessToken({
        userId: session.user.id,
        role: session.user.role,
        name: session.user.name,
    });

    const refreshToken = acccessRefreshTokenUtils.getRefreshToken({
        userId: session.user.id,
        role: session.user.role,
        name: session.user.name,
    });

    return {
        accessToken,
        refreshToken,
    }
}



export const AuthService={
    registrationServicePatient,
    loginUserservice,
    getMe,
    getNewToken,
    changePassword,
    logoutUser,
    verifyEmail,
    forgetPassword,
    resetPassword,
    googleLoginSuccess
}

