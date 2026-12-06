import { Router } from "express"
import userRoutes from "../controllers/user/routes.ts"

const router = Router()

//A szerver mukodesenek tesztelese
router.get("/", (request, response) => {
    response.send("Dumbell API működik!")
})

router.use("/api", userRoutes)

export default router



