import { Router } from "express";
import * as wishlistController from "../controllers/wishlistController.js";
import { authenticate } from "../middleware/authMiddleware.js";

const router = Router();
router.use(authenticate);

router.get("/", wishlistController.getMyWishlist);
router.post("/:propertyId", wishlistController.toggleWishlist);
router.delete("/:propertyId", wishlistController.removeFromWishlist);

export default router;
