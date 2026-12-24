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
export const getVisits2 = async (res: Response) => {
  // este esta corregido por la IA
  try {
    /*
    const allvisits = await prisma.visit.findMany()
    const allvisitors = await prisma.visitor.findMany()
    La segunda consulta espera a que termine la primera.

    Como ambas consultas son independientes, podemos utilizar Promise.all():
    */
    const [allvisits, allvisitors] = await Promise.all([
      prisma.visit.findMany(),
      prisma.visitor.findMany()
    ]);

    /*
    La estructura de la respuesta

en getVisit1  devolvés:

data: [allvisits, allvisitors]

Esto genera un array con dos arrays dentro:

{
  "message": "todo bien",
  "data": [
    [{ "id": 1, "page": "/home" }],
    [{ "id": 1, "visitorId": "abc123" }]
  ]
}

Funciona, pero en el frontend tendrías que acceder mediante índices:

response.data[0] // Visitas
response.data[1] // Visitantes

Yo devolvería un objeto con propiedades descriptivas:

data: {
  visits: allvisits,
  visitors: allvisitors
}

Así, desde React, podrías acceder directamente a data.visits y data.visitors. */
    return res.status(200).json({
      message: "Datos obtenidos correctamente",
      data: {
        visits: allvisits,
        visitors: allvisitors
      }
    });

  } catch (error: unknown) {
    console.error(error);

    return res.status(500).json({
      error: "Error al obtener las visitas"
    });
  }
};