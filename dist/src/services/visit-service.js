import { prisma } from '../utils/prisma.js';
export const registerVisit = async (data) => {
    let visitor = await prisma.visitor.findUnique({
        where: {
            visitorId: data.visitorId,
        },
    });
    if (!visitor) {
        visitor = await prisma.visitor.create({
            data: {
                visitorId: data.visitorId,
                userAgent: data.userAgent ?? null,
                language: data.language ?? null,
                timezone: data.timezone ?? null,
            },
        });
    }
    else {
        await prisma.visitor.update({
            where: {
                visitorId: data.visitorId,
            },
            data: {
                lastSeen: new Date(),
            },
        });
    }
    const visit = await prisma.visit.create({
        data: {
            visitorId: data.visitorId,
            page: data.page,
            screenWidth: data.screenWidth ?? null,
            screenHeight: data.screenHeight ?? null,
        },
    });
    return visit;
};
//# sourceMappingURL=visit-service.js.map