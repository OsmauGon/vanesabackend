import { Router } from "express";
import { createVisit, getVisits2 } from '../controllers/visit.controllers.js';
const router = Router();
router.get('/', getVisits2);
router.post("/", createVisit);
export default router;
//# sourceMappingURL=visit.routes.js.map