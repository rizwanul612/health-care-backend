import { Router } from "express";
import { AdminController } from "./admin.controller";
import { updateAdminZodSchema } from "./admin.validation";
import { checkAuth } from "../../../middleware/checkAuthotizationByToken";
import { zodMiddlewareValidateRequest } from "../../../middleware/zodmiddlewarevalidationRequest";
import { Role } from "../../../generated/prisma/enums";

const router = Router();

router.get("/",
    checkAuth(Role.ADMIN, Role.SUPER_ADMIN),
    AdminController.getAllAdmins);
router.get("/:id",
    checkAuth(Role.ADMIN, Role.SUPER_ADMIN),
    AdminController.getAdminById);
router.patch("/:id",
    checkAuth(Role.SUPER_ADMIN),
    zodMiddlewareValidateRequest(updateAdminZodSchema), AdminController.updateAdmin);
router.delete("/:id",
    checkAuth(Role.SUPER_ADMIN),
    AdminController.deleteAdmin);
    
router.patch("/change-user-status", 
    checkAuth(Role.SUPER_ADMIN, Role.ADMIN),
     AdminController.changeUserStatus);
router.patch("/change-user-role",
     checkAuth(Role.SUPER_ADMIN),
     AdminController.changeUserRole);
export const AdminRoutes = router;