import { Router } from "express";
import { linkStats, overview } from "../controllers/statsController.js";
import { protect } from "../middleware/auth.js";

const router = Router();
router.use(protect);
router.get("/overview", overview);
router.get("/link/:id", linkStats);
export default router;
