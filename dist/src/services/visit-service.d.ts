import type { CreateVisitDto } from '../types/visit-type.js';
export declare const registerVisit: (data: CreateVisitDto) => Promise<{
    id: number;
    visitorId: string;
    page: string;
    screenWidth: number | null;
    screenHeight: number | null;
    createdAt: Date;
}>;
//# sourceMappingURL=visit-service.d.ts.map