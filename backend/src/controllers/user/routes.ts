import { Router } from "express"
import { register, login } from "./userController.ts"

const router = Router()

//Nyilvanos mindenki szamara
router.post("/auth/register", register)
router.post("/auth/login", login)

export default router