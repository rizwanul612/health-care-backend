import { Request, Response } from "express";
import { AuthService } from "./auth.service";
import { catchAsync } from "../../shared/catchAsync";
import { sendResponse } from "../../shared/sendResponce";
import { setTokenUtil } from "better-auth/oauth2";
import { acccessRefreshTokenUtils } from "../../utils/accessrefreshtoken";
//import { AppError } from "../../../customErrorHandler/throwError";
import status from "http-status";
import { CookieUtils } from "../../utils/cookie";
import { envVers } from "../../../config/env";
import { auth } from "../../lib/auth";
import AppError from "../../../customErrorHandler/throwError";


const registrationControllerPatient = catchAsync(
    async (req: Request, res: Response) => {
          const payload=req.body; 
          const result=await AuthService.registrationServicePatient(payload);
           const{accessToken,refressToken,token, ...rest}=result
          acccessRefreshTokenUtils.setAccessTokenIntoCookie(res,accessToken);
          acccessRefreshTokenUtils.setRefreshTokenIntoCookie(res,refressToken);
          acccessRefreshTokenUtils.setBetterAuthSessionCookies(res,token as string)
          sendResponse(res,{
               httpStatusCode:201,
               success:true,
               message:"patient registration created successfully",
               data:{
                accessToken,
                refressToken,
                token,
                ...rest

               }  
          })     
}
)

const loginUserController = catchAsync(
    async (req: Request, res: Response) => {
          const payload=req.body;   
          const result=await AuthService.loginUserservice(payload);

          const{accessToken,refressToken,token, ...rest}=result
          acccessRefreshTokenUtils.setAccessTokenIntoCookie(res,accessToken);
          acccessRefreshTokenUtils.setRefreshTokenIntoCookie(res,refressToken);
          acccessRefreshTokenUtils.setBetterAuthSessionCookies(res,token)
          sendResponse(res,{
               httpStatusCode:201,
               success:true,
               message:`${result?.user?.role} is login successfully`,
               data:{
                   token,
                   accessToken,
                   refressToken,
                ...rest,
               }
              
          })    
}
)

const getMe = catchAsync( async(req:Request,res:Response)=>{
    try{
    const user = req.user;
    const result=await AuthService.getMe(user);

            res.status(201).json({
            success:true,
            message:"get Me find successfully",
            data:result
        })
    } catch (error: any) {
        res.status(500).json({
            success:false,
            message:"Error GET ME",
            error:error.message
        })
    }
})

const getNewToken = catchAsync(async (req: Request, res: Response) => {
   // কুকি থেকে টোকেন নেওয়া: প্রথমে req.cookies থেকে আগের refreshToken এবং better-auth.session_token সংগ্রহ করা হচ্ছে।
   //1st..Controller ব্রাউজারের কুকি থেকে পুরনো টোকেন নিয়ে Service-কে দেয়।
        const refreshToken = req.cookies.refreshToken;
        const betterAuthSessionToken = req.cookies["better-auth.session_token"];
        if (!refreshToken) {
            throw new AppError(status.UNAUTHORIZED, "Refresh token is missing");
        }
        const result = await AuthService.getNewToken(refreshToken, betterAuthSessionToken);
//4th.. Controller সেই নতুন টোকেনগুলো akoi rokom dekate আবার ইউজারের ব্রাউজারের কুকিতে সেভ করে দেয়।
        const { accessToken, refreshToken: newRefreshToken, sessionToken } = result;

        acccessRefreshTokenUtils.setAccessTokenIntoCookie(res, accessToken);
        acccessRefreshTokenUtils.setRefreshTokenIntoCookie(res, newRefreshToken);
        acccessRefreshTokenUtils.setBetterAuthSessionCookies(res, sessionToken);

        sendResponse(res, {
            httpStatusCode: status.OK,
            success: true,
            message: "New tokens generated successfully",
            data: {
                accessToken,
                refreshToken: newRefreshToken,
                sessionToken,
            },
        });
    }
)

const changePassword = catchAsync(
    async (req: Request, res: Response) => {
        const payload = req.body;
        const betterAuthSessionToken = req.cookies["better-auth.session_token"];

        const result = await AuthService.changePassword(payload, betterAuthSessionToken);

        const { accessToken, refreshToken, token } = result;

        acccessRefreshTokenUtils.setAccessTokenIntoCookie(res, accessToken);
        acccessRefreshTokenUtils.setRefreshTokenIntoCookie(res, refreshToken);
        acccessRefreshTokenUtils.setBetterAuthSessionCookies(res, token as string);

        sendResponse(res, {
            httpStatusCode: status.OK,
            success: true,
            message: "Password changed successfully",
            data: result,
        });
    }
)

const logoutUser = catchAsync(
    async (req: Request, res: Response) => {
        const betterAuthSessionToken = req.cookies["better-auth.session_token"];
        const result = await AuthService.logoutUser(betterAuthSessionToken);
        CookieUtils.clearCookie(res, 'accessToken', {
            httpOnly: true,
            secure: true,
            sameSite: "none",
        });
        CookieUtils.clearCookie(res, 'refreshToken', {
            httpOnly: true,
            secure: true,
            sameSite: "none",
        });
        CookieUtils.clearCookie(res, 'better-auth.session_token', {
            httpOnly: true,
            secure: true,
            sameSite: "none",
        });

        sendResponse(res, {
            httpStatusCode: status.OK,
            success: true,
            message: "User logged out successfully",
            data: result,
        });
    }
)
const verifyEmail = catchAsync(
    async (req: Request, res: Response) => {
        const { email, otp } = req.body;
        await AuthService.verifyEmail(email, otp);

        sendResponse(res, {
            httpStatusCode: status.OK,
            success: true,
            message: "Email verified successfully",
        });
    }
)

const forgetPassword = catchAsync(
    async (req: Request, res: Response) => {
        const { email } = req.body;
        await AuthService.forgetPassword(email);

        sendResponse(res, {
            httpStatusCode: status.OK,
            success: true,
            message: "Password reset OTP sent to email successfully",
        });
    }
)

const resetPassword = catchAsync(
    async (req: Request, res: Response) => {
        const { email, otp, newPassword } = req.body;
        await AuthService.resetPassword(email, otp, newPassword);

        sendResponse(res, {
            httpStatusCode: status.OK,
            success: true,
            message: "Password reset successfully",
        });
    }
)

// /api/v1/auth/login/google?redirect=/profile
const googleLogin = catchAsync((req: Request, res: Response) => {
    const redirectPath = req.query.redirect || "/dashboard";

    const encodedRedirectPath = encodeURIComponent(redirectPath as string);
//6.Google-এ সফলভাবে লগইন শেষ হলে Better Auth ব্রাউজারকে /api/v1/auth/google/success?redirect=...  রাউটে পাঠায় 
    const callbackURL = `${envVers.BETTER_AUTH_URL}/api/v1/auth/google/success?redirect=${encodedRedirectPath}`;
// 1st name come from googleRedirect.ejs same to same name of callbackURL,betterAuthUrl 
// 2nd এরপর res.render("googleRedirect", ...) এর মাধ্যমে googleRedirect.ejs পেজটি লোড করে এবং তার ভেতর 
// callbackURL ও betterAuthUrl localhost 5000 পাঠিয়ে দেয়।

    res.render("googleRedirect", {
        callbackURL : callbackURL,
        betterAuthUrl : envVers.BETTER_AUTH_URL
    })
})

const googleLoginSuccess = catchAsync(async (req: Request, res: Response) => {
    const redirectPath = req.query.redirect as string || "/dashboard";
//6.1 এবং সাথে better-auth.session_token কুকিটি পাঠিয়ে দেয়।
    const sessionToken = req.cookies["better-auth.session_token"];

    if(!sessionToken){
        return res.redirect(`${envVers.FRONTEND_URL}/login?error=oauth_failed`);
    }
//7 কন্ট্রোলারটি req.cookies["better-auth.session_token"] থেকে টোকেনটি নিয়ে auth.api.getSession(...) 
// এর মাধ্যমে যাচাই করে। যদি সেশন বা ইউজার না পাওয়া যায়, তবে ইউজারকে এরর মেসেজসহ ফ্রন্টএন্ডের /login পেজে ফেরত পাঠানো হয়।
    const session = await auth.api.getSession({
        headers:{
            "Cookie" : `better-auth.session_token=${sessionToken}`
        }
    })

    if (!session) {
        return res.redirect(`${envVers.FRONTEND_URL}/login?error=no_session_found`);
    }


    if(session && !session.user){
        return res.redirect(`${envVers.FRONTEND_URL}/login?error=no_user_found`);
    }

//8.পাঠানো হয় service e Session এর মাধ্যমে যাচাই করে user exist or not । যদি সেশন বা ইউজার না পাওয়া যায়, 
    const result = await AuthService.googleLoginSuccess(session);
//9.এরপর service ইউজারের userId, role এবং name দিয়ে আপনার অ্যাপ্লিকেশনের নিজস্ব accessToken ও refreshToken তৈরি করে controller k pathai।
    const {accessToken, refreshToken} = result;
//10. কন্ট্রোলারটি acccessRefreshTokenUtils ব্যবহার করে ব্রাউজারের কুকিতে নতুন accessToken এবং refreshToken সেট করে।
    acccessRefreshTokenUtils.setAccessTokenIntoCookie(res, accessToken);
    acccessRefreshTokenUtils.setRefreshTokenIntoCookie(res, refreshToken);
 //11. ওপেন রিডাইরেক্ট (Open Redirect) আক্রমণ ঠেকাতে redirectPath যাচাই করে (startsWith("/") && !redirectPath.startsWith("//"))
 //  এবং সবশেষে ইউজারকে ${envVers.FRONTEND_URL}${finalRedirectPath} ঠিকানায় পাঠিয়ে দেয়।
    const isValidRedirectPath = redirectPath.startsWith("/") && !redirectPath.startsWith("//");
    const finalRedirectPath = isValidRedirectPath ? redirectPath : "/dashboard";

    res.redirect(`${envVers.FRONTEND_URL}${finalRedirectPath}`);
})
// যখন OAuth প্রক্রিয়ায় কোনো সমস্যা হয় (যেমন ইউজার Google লগইন ক্যানসেল করলে বা state কুকি না মিললে),
//  তখন এই রাউটের URL-এ ?error=... প্যারামিটার হিসেবে এররের কারণ আসে।
const handleOAuthError = catchAsync((req: Request, res: Response) => {
    const error = req.query.error as string || "oauth_failed";
    res.redirect(`${envVers.FRONTEND_URL}/login?error=${error}`);
})

export const AuthController={
    registrationControllerPatient,
    loginUserController,
    getMe,
    getNewToken,
    changePassword,
    logoutUser,
    verifyEmail,
    forgetPassword,
    resetPassword,
    googleLogin,
    googleLoginSuccess,
    handleOAuthError
}
// router.get("/login/google", AuthController.googleLogin);
// router.get("/google/success", AuthController.googleLoginSuccess);
// router.get("/oauth/error", AuthController.handleOAuthError);