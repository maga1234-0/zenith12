import { CallableRequest, HttpsError } from "firebase-functions/v2/https";

export function checkAuth(request: CallableRequest) {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "L'utilisateur doit être connecté.");
  }
  return request.auth;
}
