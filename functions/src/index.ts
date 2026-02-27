import { initializeApp } from "firebase-admin/app";

initializeApp();

export { onUserCreate } from "./auth/onUserCreate";
export { createReservation } from "./reservations/createReservation";
export { generateInvoice } from "./finance/generateInvoice";
export { createPayment } from "./finance/createPayment";
export { auditLogTrigger } from "./audit/writeAuditLog";
