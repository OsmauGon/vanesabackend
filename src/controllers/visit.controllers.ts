import { Request, Response } from "express";
import { registerVisit } from '../services/visit-service.js'

export const createVisit = async (
  req: Request,
  res: Response
) => {
  console.log("recibimos visita")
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