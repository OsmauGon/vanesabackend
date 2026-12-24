import { Request, Response } from "express";
import { registerVisit } from '../services/visit-service.js'
import { prisma } from "../utils/prisma.js";

export const createVisit = async (
  req: Request,
  res: Response
) => {
  try {
    const visit = await registerVisit(req.body);

    return res.status(201).json({
      success: true,
      visit,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Error registering visit",
    });
  }
};


export const getVisits = async (res: Response)=>{
  try {
    const allvisits = await prisma.visit.findMany()
    const allvisitors = await prisma.visitor.findMany()

    res.status(200).json({message: "todo bien", data: [allvisits, allvisitors]})
  } catch (error) {
    console.log(error)
    res.status(500).json({ error: "Error al obtener las visitas" });
  
  }
}