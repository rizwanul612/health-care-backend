import {  Router } from "express";
import { userControllerObj } from "./user.controller";
import { zodMiddlewareValidateRequest } from "../../../middleware/zodmiddlewarevalidationRequest";
import { createDoctorZodSchema } from "./user.zodSchema.validation";


const router = Router();


router.post('/create-doctor', zodMiddlewareValidateRequest(createDoctorZodSchema) ,userControllerObj.createUserController);
// router.get('/', specialtyControllerObj.getAllSpecialtyController);
// router.delete('/:id', specialtyControllerObj.deleteSpecialtyController);

export const UserRoutes = router;