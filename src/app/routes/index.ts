import { Router } from "express"
import { AuthRoutes } from "../module/auth/auth.route";
import { SpecialtyRoutes } from "../module/specialty/specialty.route";
import { UserRoutes } from "../module/user/user.route";
import { doctorRouter } from "../module/doctor/doctor.route";
const router =Router()


router.use("/auth",AuthRoutes)
router.use("/specialty",SpecialtyRoutes)
router.use("/users",UserRoutes)
router.use("/doctor",doctorRouter)

export const IndexRouters=router;