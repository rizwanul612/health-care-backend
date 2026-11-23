import Stripe from "stripe";
import { envVers } from "./env";

export const stripe = new Stripe(envVers.STRIPE_SECRET_KEY)

// export const stripe = new Stripe(envVers.STRIPE_SECRET_KEY as string, {
//   // Cast as any if TypeScript complains about the older version string
//   apiVersion: "2024-06-20" as any, 
// });