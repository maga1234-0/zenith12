import { initializeApp } from "firebase-admin/app";

initializeApp();

export { createReservation } from "./reservations/createReservation";
export { createPayment } from "./finance/createPayment";
export { onUserCreate } from "./auth/onUserCreate";
export { deleteStaffUser } from "./auth/deleteStaffUser";
export { suspendUser } from "./auth/suspendUser";
