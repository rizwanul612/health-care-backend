import { Router } from "express";
import { doctorControllrts } from "./doctor.controller";
import { checkAuth } from "../../../middleware/checkAuthotizationByToken";
import { Role } from "../../../generated/prisma/enums";

const router = Router();

router.get("/all-doctors",checkAuth(Role.DOCTOR,Role.ADMIN,Role.PATIENT),doctorControllrts.getdoctorController)

export const doctorRouter= router