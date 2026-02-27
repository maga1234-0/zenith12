import { initializeApp } from "firebase-admin/app";

initializeApp();

export { onUserCreate } from "./auth/onUserCreate";
export { createReservation } from "./reservations/createReservation";
export { createPayment, generateInvoice } from "./finance/generateInvoice";
export { auditLogTrigger } from "./audit/writeAuditLog";
