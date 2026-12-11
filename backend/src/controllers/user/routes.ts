import { Router } from "express"
import { register, login, sajatProfil } from "./userController.ts"
import { authenticate } from "../../middleware/authMiddleware.ts"

const router = Router()

//Nyilvanos mindenki szamara
router.post("/auth/register", register)
router.post("/auth/login", login)

//TAG, RECEPCIOS, ADMIN
router.get("/users/me", authenticate, sajatProfil)

export default router