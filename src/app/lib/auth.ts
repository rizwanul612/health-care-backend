import { betterAuth, } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "./prisma";
import { Role, UserStatus } from "../../generated/prisma/browser";
import { bearer, emailOTP } from "better-auth/plugins";
import { sendEmail } from "../utils/email";
import { envVers } from "../../config/env";


export const auth = betterAuth({
    baseURL:envVers.BETTER_AUTH_URL,
    secret:envVers.BETTER_AUTH_SECRET,
    database: prismaAdapter(prisma, {
        provider: "postgresql", // or "mysql", "sqlite", ...etc
    }),
     emailAndPassword: { 
    enabled: true, 
    requireEmailVerification:true,
  },
  //5th (auth.ts)
//• Google-এ সফলভাবে লগইন করার পর Google ইউজারকে আবার Better Auth-এর কলব্যাক URL-এ ফেরত পাঠায়।
//• ইউজার প্রথমবার লগইন করলে mapProfileToUser ফাংশনটি স্বয়ংক্রিয়ভাবে ডাটাবেজে ইউজারের জন্য role: Role.PATIENT, status: UserStatus.ACTIVE এবং emailVerified: true সেট করে দেয়।
//• সবশেষে Better Auth ব্রাউজারে sessionToken কুকি সেট করে এবং ইউজারকে আপনার নির্ধারিত callbackURL (/api/v1/auth/google/success?redirect=/profile)-এ পাঠিয়ে দেয়।

  socialProviders:{
        google:{
            clientId: envVers.GOOGLE_CLIENT_ID,
            clientSecret: envVers.GOOGLE_CLIENT_SECRET,
            // callbackUrl: envVars.GOOGLE_CALLBACK_URL,
            mapProfileToUser: ()=>{
                return {
                    role : Role.PATIENT,
                    status : UserStatus.ACTIVE,
                    needPasswordChange : false,
                    emailVerified : true,
                    isDeleted : false,
                    deletedAt : null,
                }
            }
        }
    },
  emailVerification:{
    sendOnSignUp:true,
    sendOnSignIn:true,
    autoSignInAfterVerification:true,

  }, 
  user:{
    additionalFields: {
        role:{
            type: "string",
            required: true,
            defaultValue: Role.PATIENT,
        },
        status:{
            type: "string",
            required: true,
            defaultValue: UserStatus.ACTIVE,
        },
        needPasswordChange:{
            type: "boolean",
            required: true,
            defaultValue: false
    },
    isDeleted:{
        type: "boolean",
        required: true,
        defaultValue: false
  },
  deletedAt:{
    type: "date",
    required: false,
    defaultValue: null
  }
}
  },
  plugins:[
        bearer(),
        emailOTP({
            overrideDefaultEmailVerification: true,
            async sendVerificationOTP({email, otp, type}) {
                if(type === "email-verification"){
                  const user = await prisma.user.findUnique({
                    where : {
                        email,
                    }
                  })

                   if(!user){
                    console.error(`User with email ${email} not found. Cannot send verification OTP.`);
                    return;
                   }

                   if(user && user.role === Role.SUPER_ADMIN){
                    console.log(`User with email ${email} is a super admin. Skipping sending verification OTP.`);
                    return;
                   }
                  
                  if(user && !user.emailVerified){
                    sendEmail({
                        to : email,
                        subject : "Verify your email",
                        templateName : "otp",
                        templateData :{
                            name : user.name,
                            otp,
                        }
                    })
                  }
                }else if(type === "forget-password"){
                    const user = await prisma.user.findUnique({
                        where : {
                            email,
                        }
                    })

                    if(user){
                        sendEmail({
                            to : email,
                            subject : "Password Reset OTP",
                            templateName : "otp",
                            templateData :{
                                name : user.name,
                                otp,
                            }
                        })
                    }
                }
            },
            expiresIn : 2 * 60, // 2 minutes in seconds
            otpLength : 6,
        })
    ],
  session:{
    expiresIn:60*60*60*24, //1 day in seconds
    updateAge:60*60*60*24, //1 day in seconds
    cookieCache:{
      enabled:true,
      maxAge:60*60*60*24, //1 day in seconds
    }
  },
  // google loging
  redirectURLs:{
        signIn : `${envVers.BETTER_AUTH_URL}/api/v1/auth/google/success`,
    },

    trustedOrigins: [process.env.BETTER_AUTH_URL || "http://localhost:5000", envVers.FRONTEND_URL],


    advanced: {
        // disableCSRFCheck: true,
        useSecureCookies : false,
        cookies:{
            state:{
                attributes:{
                    sameSite: "none",
                    secure: true,
                    httpOnly: true,
                    path: "/",
                }
            },
            sessionToken:{
                attributes:{
                    sameSite: "none",
                    secure: true,
                    httpOnly: true,
                    path: "/",
                }
            }
        }
    }

});