import { Router } from "express";
//import { doctorControllrts } from "./doctor.controller";
import { checkAuth } from "../../../middleware/checkAuthotizationByToken";
import { Role } from "../../../generated/prisma/enums";
import { DoctorController } from "./doctor.controller";
import { zodMiddlewareValidateRequest } from "../../../middleware/zodmiddlewarevalidationRequest";
import { updateDoctorZodSchema } from "./doctor.validation";

const router = Router();

router.get("/all-doctors",checkAuth(Role.DOCTOR,Role.SUPER_ADMIN,Role.ADMIN,Role.PATIENT),DoctorController.getAllDoctors)

router.get("/:id",
    checkAuth(Role.ADMIN, Role.SUPER_ADMIN),
    DoctorController.getDoctorById);
router.patch("/:id",
    checkAuth(Role.ADMIN, Role.SUPER_ADMIN),
    zodMiddlewareValidateRequest(updateDoctorZodSchema), DoctorController.updateDoctor);
router.delete("/:id",
    checkAuth(Role.ADMIN, Role.SUPER_ADMIN),
    DoctorController.deleteDoctor);

    
export const doctorRouter= router