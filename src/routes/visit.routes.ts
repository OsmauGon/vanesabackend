import { Router } from "express";
import { createVisit, getVisits } from '../controllers/visit.controllers.js'

const router = Router();
router.get('/', getVisits)
router.post("/", createVisit);

export default router;