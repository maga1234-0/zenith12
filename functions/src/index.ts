import { initializeApp } from "firebase-admin/app";

initializeApp();

export { createReservation } from "./reservations/createReservation";
export { createPayment } from "./finance/createPayment";
