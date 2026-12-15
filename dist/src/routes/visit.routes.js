import { Router } from "express";
import { createVisit } from '../controllers/visit.controllers.js';
const router = Router();
router.post("/", createVisit);
export default router;
//# sourceMappingURL=visit.routes.js.map