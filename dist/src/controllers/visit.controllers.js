import { registerVisit } from '../services/visit-service.js';
import { prisma } from "../utils/prisma.js";
export const createVisit = async (req, res) => {
    try {
        const visit = await registerVisit(req.body);
        return res.status(201).json({
            success: true,
            visit,
        });
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Error registering visit",
        });
    }
};
export const getVisits = async (res) => {
    try {
        const allvisits = await prisma.visit.findMany();
        const allvisitors = await prisma.visitor.findMany();
        res.status(200).json({ message: "todo bien", data: [allvisits, allvisitors] });
    }
    catch (error) {
        console.log(error);
        res.status(500).json({ error: "Error al obtener las visitas" });
    }
};
export const getVisits2 = async (req, res) => {
    /*
    Si esta función se utiliza directamente como controlador de una ruta de Express, Express le pasa los argumentos en este orden:
    req: objeto Request.
    res: objeto Response.
    next: función para continuar con el siguiente middleware.
    
    Por lo tanto, tu parámetro res estaría recibiendo realmente el objeto Request. Y como Request no tiene el método .status(), aparece el error. Es importante agregar a req: Request como primer parámetro. Aunque no utilices req dentro de la función, es necesario respetar el orden de los argumentos que proporciona Express.
    */
    console.log("Debemos devolver todos los registro de visita");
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
            message: "todo bien",
            data: {
                visits: allvisits,
                visitors: allvisitors
            }
        });
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({
            error: "Error al obtener las visitas"
        });
    }
};
/*
Para realizar optimizacion vamos a estructurar este controlador para que:
-contabilizar la cantidad de visitas y visitantes y primedio
-enlistar (con paginacion) los registros de visitas y visitantes
-mostrar en orden descendente la cantidad de visitas a las paginas (profesionaes, estableciminetos, etc) sin contar la pagina inicio (porque naturalmente sera la mas visitada)

1. Estadísticas generales
Total de visitas: cantidad de registros en visit.
Total de visitantes únicos: cantidad de registros en visitor.
Promedio de visitas por visitante: total de visitas dividido entre total de visitantes.

Por ejemplo:
{
  "totalVisits": 1500,
  "totalVisitors": 300,
  "averageVisits": 5
}

Esto significa que cada visitante realizó, en promedio, cinco visitas registradas.
Para evitar una división por cero, contemplaremos también el caso en que todavía no existan visitantes.

2. Listados con paginación
Necesitamos dos listados independientes:
Visitas (visit)
Ordenadas desde la más reciente hasta la más antigua.
Visitantes (visitor)
Ordenados según su última actividad (lastSeen).
Para ambos utilizaremos paginación con Prisma.

Por ejemplo:
GET /api/visits?page=1&limit=10

La respuesta podría tener esta estructura:
{
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1500,
    "totalPages": 150
  }
}(Los valores son ilustrativos).

3. Ranking de páginas más visitadas
Queremos identificar qué secciones del portal reciben más visitas.
Por ejemplo:
[
  {
    "page": "/profesionales",
    "visits": 450
  },
  {
    "page": "/establecimientos",
    "visits": 320
  },
  {
    "page": "/servicios",
    "visits": 180
  }
](Los valores son ilustrativos).

Utilizaremos groupBy() de Prisma para agrupar las visitas por página, contar los registros y ordenarlos de mayor a menor.

Importante: excluiremos la página de inicio del ranking, tal como propones.
*/
export const getVisits3 = async (req, res) => {
    try {
        const page = Number(req.query.page ?? 1);
        const limit = Number(req.query.limit ?? 10);
        if (!Number.isSafeInteger(page) ||
            !Number.isSafeInteger(limit) ||
            page < 1 ||
            limit < 1 ||
            limit > 100 ||
            (page - 1) * limit > Number.MAX_SAFE_INTEGER) {
            return res.status(400).json({ error: "Parametros de paginacion invalidos" });
        }
        const skip = (page - 1) * limit;
        const [allvisits, allvisitors, totalVisits, totalVisitors] = await Promise.all([
            prisma.visit.findMany({
                skip,
                take: limit,
                orderBy: {
                    createdAt: "desc"
                }
            }),
            prisma.visitor.findMany({
                skip,
                take: limit,
                orderBy: {
                    lastSeen: "desc"
                }
            }),
            prisma.visit.count(),
            prisma.visitor.count()
        ]);
        const averageVisits = totalVisitors > 0
            ? totalVisits / totalVisitors
            : 0;
        return res.status(200).json({
            message: "todo bien",
            data: {
                visits: allvisits,
                visitors: allvisitors,
                stats: {
                    totalVisits,
                    totalVisitors,
                    averageVisits
                },
                pagination: {
                    page,
                    limit,
                    visits: {
                        total: totalVisits,
                        totalPages: Math.ceil(totalVisits / limit)
                    },
                    visitors: {
                        total: totalVisitors,
                        totalPages: Math.ceil(totalVisitors / limit)
                    }
                }
            }
        });
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({
            error: "Error al obtener las visitas"
        });
    }
    /**
     ¿Qué cambia respecto al controlador original?
  
  Antes prisma.visit.findMany() recuperaba todos los registros.
  
  Ahora:
  prisma.visit.findMany({
    skip,
    take: limit,
    orderBy: {
      createdAt: "desc"
    }
  }) recupera únicamente los registros correspondientes a la página solicitada, comenzando por los más recientes.
  
  Por ejemplo:
  Petición	Registros
  ?page=1&limit=10	1 al 10
  ?page=2&limit=10	11 al 20
  ?page=3&limit=10	21 al 30
  
  El orden se determina por createdAt, no por el identificador.
  Un detalle importante: estamos aplicando la misma página y el mismo límite a visitas y visitantes, aunque ambos listados pueden tener cantidades diferentes de páginas.
  Para un dashboard con controles de paginación independientes, posteriormente convendría utilizar endpoints separados.
  También sería recomendable añadir un segundo criterio de ordenación por id para garantizar un orden estable cuando varios registros compartan la misma fecha.
  
  ¿Qué dejamos pendiente?
  Todavía no incorporamos:
  El promedio de visitas por visitante.
  El ranking de páginas más visitadas.
  La exclusión de la página de inicio.
  */
};
export const getVisitsStats = async (req, res) => {
    try {
        const [totalVisits, totalVisitors] = await Promise.all([
            prisma.visit.count(),
            prisma.visitor.count()
        ]);
        const averageVisits = totalVisitors > 0
            ? totalVisits / totalVisitors
            : 0;
        return res.status(200).json({
            message: "todo bien",
            data: {
                totalVisits,
                totalVisitors,
                averageVisits
            }
        });
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({
            error: "Error al obtener los stats"
        });
    }
};
export const getVisitsPagination = async (req, res) => {
    try {
        const page = Number(req.query.page ?? 1);
        const limit = Number(req.query.limit ?? 10);
        if (!Number.isSafeInteger(page) ||
            !Number.isSafeInteger(limit) ||
            page < 1 ||
            limit < 1 ||
            limit > 100 ||
            (page - 1) * limit > Number.MAX_SAFE_INTEGER) {
            return res.status(400).json({ error: "Parametros de paginacion invalidos" });
        }
        const skip = (page - 1) * limit;
        const [allvisits, allvisitors, totalVisits, totalVisitors] = await Promise.all([
            prisma.visit.findMany({
                skip,
                take: limit,
                orderBy: [
                    { createdAt: "desc" },
                    { id: "desc" }
                ]
            }),
            prisma.visitor.findMany({
                skip,
                take: limit,
                orderBy: [
                    { lastSeen: "desc" },
                    { id: "desc" }
                ]
            }),
            prisma.visit.count(),
            prisma.visitor.count()
        ]);
        return res.status(200).json({
            message: "todo bien",
            data: {
                visits: allvisits,
                visitors: allvisitors,
                pagination: {
                    page,
                    limit,
                    visits: {
                        total: totalVisits,
                        totalPages: Math.ceil(totalVisits / limit)
                    },
                    visitors: {
                        total: totalVisitors,
                        totalPages: Math.ceil(totalVisitors / limit)
                    }
                }
            }
        });
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({
            error: "Error al obtener la paginacion de visitas"
        });
    }
};
export const getVisitsRanking = async (req, res) => {
    try {
        const pages = await prisma.visit.groupBy({
            by: ["page"],
            where: {
                page: {
                    not: "/"
                }
            },
            _count: {
                page: true
            },
            orderBy: {
                _count: {
                    page: "desc"
                }
            }
        });
        return res.status(200).json({
            message: "todo bien",
            data: {
                ranking: pages
            }
        });
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({
            error: "Error al obtener el ranking de visitas"
        });
    }
};
//# sourceMappingURL=visit.controllers.js.map