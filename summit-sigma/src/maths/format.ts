/** Un vrai signe moins, et la virgule française. */
export const minus = (n: number): string => (n < 0 ? "−" : "") + String(Math.abs(n)).replace(".", ",");
/** « + 3 » ou « − 3 », à la suite d'un autre terme. */
export const plus = (n: number): string => (n < 0 ? " − " : " + ") + String(Math.abs(n)).replace(".", ",");
/** Coefficient devant une lettre : 1 et −1 ne s'écrivent pas. */
export const coef = (k: number): string => (k === 1 ? "" : k === -1 ? "−" : minus(k));
