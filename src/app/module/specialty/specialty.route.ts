import { NextFunction, Request, Response, Router } from "express";
import { specialtyControllerObj } from "./specialty.controller";
import { CookieUtils } from "../../utils/cookie";
import { jwtUtils } from "../../utils/jwtcreateverifydecode";
import { envVers } from "../../../config/env";
//import { AppError } from "../../../customErrorHandler/throwError";
import { checkAuth } from "../../../middleware/checkAuthotizationByToken";
import { Role } from "../../../generated/prisma/enums";
import { multerUpload } from "../../../config/multer.config";
import { zodMiddlewareValidateRequest } from "../../../middleware/zodmiddlewarevalidationRequest";
import { SpecialtyValidation } from "./specialty.validation";


const router = Router();
router.post('/', multerUpload.single("file"), zodMiddlewareValidateRequest(SpecialtyValidation.createSpecialtyZodSchema), specialtyControllerObj.createSpecialtyController);
// router.get('/',async(req:Request,res:Response,next:NextFunction)=>{
//     try{
//          const accessToken= CookieUtils.getCookie(req, 'accessToken');
//          if(!accessToken){
//             throw new AppError(401,'AccessToken not found in cookies')
//          }

//          const verifyToken= jwtUtils.verifyJwtToken(accessToken,envVers.ACCESS_TOKEN_SECRET);
//          if(!verifyToken.success){
//             throw new AppError(401,'unauthorized Access! token did not verified by your secrec code');
//          }

//         if(verifyToken.data!.role !=='PATIENT'){
//             throw new AppError(403,'Forbodden access! You do not have Permission')
//         }


//          next()
//     } catch(error:any){
//          next(error)
//     }
//}, specialtyControllerObj.getAllSpecialtyController);
router.get('/', checkAuth(Role.ADMIN,Role.SUPER_ADMIN,Role.DOCTOR,Role.PATIENT), specialtyControllerObj.getAllSpecialtyController);
router.delete('/:id', specialtyControllerObj.deleteSpecialtyController);

export const SpecialtyRoutes = router;