import { Router } from "express";
import { createVisit, getVisits, getVisits2, getVisitsPagination, getVisitsRanking, getVisitsStats } from '../controllers/visit.controllers.js'

const router = Router();
router.get('/stats',getVisitsStats)
router.get('/pagination',getVisitsPagination)
router.get('/ranking',getVisitsRanking)
router.post("/", createVisit);

export default router;