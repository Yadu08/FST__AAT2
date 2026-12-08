import { Router } from "express";
import { createLink, deleteLink, getLink, listLinks, updateLink } from "../controllers/linkController.js";
import { protect } from "../middleware/auth.js";

const router = Router();
// Every management route is behind authentication. Only the public redirect
// in server/routes/redirect.js is open, and it exposes no link data.
router.use(protect);
router.get("/", listLinks);
router.post("/", createLink);
router.get("/:id", getLink);
router.patch("/:id", updateLink);
router.delete("/:id", deleteLink);
export default router;
