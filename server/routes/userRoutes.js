import { Router } from "express";
import { Login, Logout, Refresh, Register, UpdateUser, blockUser } from "../controllers/userController.js";
import { auth } from "../middlewares/auth.js";
import { validateLogin,validateUpdateUser,validateSignup } from "../validators/userValidator.js";
const router = Router();

router.post("/register",validateSignup, Register);
router.post("/login",validateLogin, Login);
router.put("/update", auth,validateUpdateUser, UpdateUser);
router.put("/block/:userId", auth, blockUser);
router.post("/logout", auth, Logout);
router.get("/refresh", Refresh);

export default router;
