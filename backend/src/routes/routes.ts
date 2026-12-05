import { Router } from "express";

const router: Router = Router();

// A szerver működésének tesztelése
router.get("/", (request, response) => {
    response.status(200).send("Dumbell API működik!")
});

export default router;