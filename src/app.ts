/* eslint-disable @typescript-eslint/no-explicit-any */
import { toNodeHandler } from "better-auth/node";
import cookieParser from "cookie-parser";
import cors from "cors";
import express, { Application, Request, Response } from "express";
import cron from "node-cron";
import path from "path";
import qs from "qs";
//import { envVars } from "./app/config/env";
import { auth } from "./app/lib/auth";
//import { globalErrorHandler } from "./app/middleware/globalErrorHandler";
//import { notFound } from "./app/middleware/notFound";
import { AppointmentService } from "./app/module/appointment/appointment.service";
import { PaymentController } from "./app/module/payment/payment.controller";
import { envVers } from "./config/env";
import { IndexRouters } from "./app/routes";
import { globalErrorHandler } from "./middleware/globalErrorHandler";
import { notFound } from "./middleware/notFound";
//import { IndexRoutes } from "./app/routes";

const app: Application = express();
app.set("query parser", (str : string) => qs.parse(str));

app.set("view engine", "ejs");
app.set("views",path.resolve(process.cwd(), `src/app/templates`) )

app.post("/webhook", express.raw({ type: "application/json" }), PaymentController.handleStripeWebhookEvent)

app.use(cors({
    origin : [envVers.FRONTEND_URL, envVers.BETTER_AUTH_URL, "http://localhost:3000", "http://localhost:5000"],
    credentials : true,
    methods : ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders : ["Content-Type", "Authorization"]
}))

app.use("/api/auth", toNodeHandler(auth))

// Enable URL-encoded form data parsing
app.use(express.urlencoded({ extended: true }));

// Middleware to parse JSON bodies
app.use(express.json());
app.use(cookieParser())
app.use(express.urlencoded({ extended: true }));

cron.schedule("*/25 * * * *", async () => {
    try {
        console.log("Running cron job to cancel unpaid appointments...");
        await AppointmentService.cancelUnpaidAppointments();
    } catch (error : any) {
        console.error("Error occurred while canceling unpaid appointments:", error.message);    
    }
})

app.use("/api/v1", IndexRouters);

// Basic route
app.get('/', async (req: Request, res: Response) => {
    res.status(201).json({
        success: true,
        message: 'API is working',
    })
});

app.use(globalErrorHandler)
app.use(notFound)


export default app;







// import express, { Application, NextFunction, Request, Response } from "express";
// import path from "path";
// import cors from "cors";
// import cookieParser from "cookie-parser";
// import { z } from "zod";
// import { toNodeHandler } from "better-auth/node";
// import cron from "node-cron";
// import { IndexRouters } from "./app/routes";
// import { envVers } from "./config/env";
// import { auth } from "./app/lib/auth";
// import { deleteFileFromCloudinary } from "./config/cloudinary.config";
// import qs from "qs";
// import { PaymentController } from "./app/module/payment/payment.controller";
// import { AppointmentService } from "./app/module/appointment/appointment.service";
// import { notFound } from "./middleware/notFound";
// import { globalErrorHandler } from "./middleware/globalErrorHandler";


// const app: Application = express();
// //query parser for query builder search,filter,pagination,sort order etc
// app.set("query parser", (str : string) => qs.parse(str));
// // View engine setup (EJS for Google login)
// app.set("view engine", "ejs");
// app.set("views", path.resolve(process.cwd(), "src/app/templates"));

// //stripe payment getway
//  app.post("/webhook", express.raw({ type: "application/json" }), PaymentController.handleStripeWebhookEvent)

// // CORS configuration
// app.use(
//   cors({
//     origin: [
//       envVers.FRONTEND_URL,
//       envVers.BETTER_AUTH_URL,
//       "http://localhost:3000",
//       "http://localhost:5000",
//     ],
//     credentials: true,
//     methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
//     allowedHeaders: ["Content-Type", "Authorization"],
//   })
// );
// //auto schedule cancel in between certain week,date,month,hour,minute
// cron.schedule("*/25 * * * *", async () => {
//     try {
//         console.log("Running cron job to cancel unpaid appointments...");
//         await AppointmentService.cancelUnpaidAppointments();
//     } catch (error : any) {
//         console.error("Error occurred while canceling unpaid appointments:", error.message);    
//     }
// })
// // Better Auth handler (placed before express.json() as required by Better Auth)
// app.use("/api/auth", toNodeHandler(auth));

// // Body & Cookie parsers
// app.use(express.json());
// app.use(express.urlencoded({ extended: true }));
// app.use(cookieParser());

// // Application routes
// app.use("/api/v1", IndexRouters);

// // Global Error Handler
// interface TErrorSources {
//   path: string;
//   message: string;
// }

// app.use(async (err: any, req: Request, res: Response, next: NextFunction) => {
  
  
//   if (envVers.NODE_ENV === "development") {
//     console.error("Error From Global Error Handler:", err);
//   }

//   // Cleanup uploaded Cloudinary files if an error occurs
//   try {
//     if (req.file) {
//       await deleteFileFromCloudinary(req.file.path);
//     }

//     if (req.files) {
//       if (Array.isArray(req.files) && req.files.length > 0) {
//         const imageUrls = req.files.map((file) => file.path);
//         await Promise.all(imageUrls.map((url) => deleteFileFromCloudinary(url)));
//       } else if (typeof req.files === "object") {
//         // Handles Multer upload.fields() where req.files is a dictionary of arrays
//         const filesArray = Object.values(req.files).flat();
//         const imageUrls = filesArray.map((file) => file.path);
//         await Promise.all(imageUrls.map((url) => deleteFileFromCloudinary(url)));
//       }
//     }
//   } catch (cleanupError) {
//     console.error("Failed to delete files from Cloudinary:", cleanupError);
//   }

//   const errorSource: TErrorSources[] = [];
//   let statusCode = err.statusCode || 500;
//   let message = err.message || "Internal Server Error";

//   if (err instanceof z.ZodError) {
//     statusCode = 400;
//     message = "Zod Validation Error";
//     err.issues.forEach((issue) => {
//       errorSource.push({
//         path: issue.path.join(" => ") || "unknown",
//         message: issue.message,
//       });
//     });
//   } else if (err instanceof Error) {
//     // Only infer status code from message if a custom statusCode wasn't already set
//     if (!(err as Error & { statusCode?: number }).statusCode) {
//       const lowerMsg = message.toLowerCase();
//       if (lowerMsg.includes("unauthorized") || lowerMsg.includes("accesstoken")) {
//         statusCode = 401;
//       } else if (lowerMsg.includes("forbidden")) {
//         statusCode = 403;
//       }
//     }

//     errorSource.push({
//       path: "",
//       message: err.message,
//     });
//   }

//   res.status(statusCode).json({
//     success: false,
//     message,
//     error:
//       envVers.NODE_ENV === "development"
//         ? { name: err.name, message: err.message, stack: err.stack }
//         : undefined,
//     errorSource,
//   });
// });



//  //app.use(globalErrorHandler)
//  app.use(notFound)
// export default app;
