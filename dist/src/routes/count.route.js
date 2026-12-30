import { Router } from "express";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { prisma } from "../utils/prisma.js";
const getCountsViejo = () => {
    /*
    Asi es como estaba antes de oprimisarlo
    app.get("/api/counts", async (req, res) => {
      try {
        const usuariosCount = await prisma.professional.count();
        const veterinariasCount = await prisma.establishment.count();
        const blogsCount = await prisma.blog.count();
        const eventCount = await prisma.event.count();
        const missingposts = await prisma.missingPost.count();
        const publicidad = await prisma.publicidad.count();
        const servicios = await prisma.servicio.count();
    
        const totalVisitors = await prisma.visitor.count();//visitantes unicos
        const totalVisits = await prisma.visit.count();//visitas totales
        const pages = await prisma.visit.groupBy({//paginas mas visitadas
          by: ["page"],
          _count: {
            page: true,
          },
          orderBy: {
            _count: {
              page: "desc",
            },
          },
        });
        const lastVisitors = await prisma.visitor.findMany({//ultimos visitantes
          orderBy: {
            lastSeen: "desc",
          },
        });
        const visitorPages = await prisma.visit.findMany({//recorrido de un visitante
          where: {
            visitorId: "xxxx",
          },
          orderBy: {
            createdAt: "asc",
          },
        });
    
        res.json({
          profes: usuariosCount,
          vetes: veterinariasCount,
          blogs: blogsCount,
          events: eventCount,
          missingposts: missingposts,
          publicidades: publicidad,
          servis: servicios
        });
      } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error obteniendo los conteos" });
      }
    });
    */
};
const getCounts = async (req, res) => {
    try {
        const usuariosCount = await prisma.professional.count();
        const veterinariasCount = await prisma.establishment.count();
        const blogsCount = await prisma.blog.count();
        const eventCount = await prisma.event.count();
        const missingposts = await prisma.missingPost.count();
        const publicidad = await prisma.publicidad.count();
        const servicios = await prisma.servicio.count();
        const totalVisitors = await prisma.visitor.count(); //visitantes unicos
        const totalVisits = await prisma.visit.count(); //visitas totales
        const pages = await prisma.visit.groupBy({
            by: ["page"],
            _count: {
                page: true,
            },
            orderBy: {
                _count: {
                    page: "desc",
                },
            },
        });
        const lastVisitors = await prisma.visitor.findMany({
            orderBy: {
                lastSeen: "desc",
            },
        });
        const visitorPages = await prisma.visit.findMany({
            where: {
                visitorId: "xxxx",
            },
            orderBy: {
                createdAt: "asc",
            },
        });
        res.json({
            profes: usuariosCount,
            vetes: veterinariasCount,
            blogs: blogsCount,
            events: eventCount,
            missingposts: missingposts,
            publicidades: publicidad,
            servis: servicios
        });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error obteniendo los conteos" });
    }
    try {
        const [profesCount, vetesCount, blogsCount, eventsCount, missigsCount, publisCount, servisCount, visitorsCount, visitsCount,] = await Promise.all([
            prisma.professional.count(),
            prisma.establishment.count(),
            prisma.blog.count(),
            prisma.event.count(),
            prisma.missingPost.count(),
            prisma.publicidad.count(),
            prisma.servicio.count(),
            prisma.visitor.count(),
            prisma.visit.count()
        ]);
        return res.status(200).json({
            profes: profesCount,
            vetes: vetesCount,
            blogs: blogsCount,
            events: eventsCount,
            missingposts: missigsCount,
            publicidades: publisCount,
            servis: servisCount,
            totalVisitors: visitorsCount,
            totalVisits: visitsCount
        });
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({
            error: "Error obteniendo los conteos"
        });
    }
    /*utilizamos Promise.all().
  
  Antes ejecutabas las consultas utilizando await individualmente.
  
  Ahora las iniciamos conjuntamente y esperamos a que todas terminen.
  
  Esto permite aprovechar la concurrencia de las consultas, aunque la mejora efectiva depende de las conexiones disponibles y de la base de datos. */
};
export const router = Router();
router.get('/', authMiddleware, getCounts);
//# sourceMappingURL=count.route.js.map