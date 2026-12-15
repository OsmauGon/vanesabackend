export interface CreateVisitDto {
  visitorId: string;
  page: string;
  language?: string;
  timezone?: string;
  userAgent?: string;
  screenWidth?: number;
  screenHeight?: number;
}