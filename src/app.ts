import express, { application, Application, NextFunction, Request, Response } from "express";
import { IndexRouters } from "./app/routes";
import { envVers } from "./config/env";
import z, { string } from "zod";
import cookieParser from "cookie-parser";
import path from "path";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./app/lib/auth";
import cors from "cors"

const app: Application = express();


//ejs setup for google login
app.set("view engine","ejs");
app.set("views",path.resolve(process.cwd(),`src/app/templates`))
//
app.use(cors({
    origin : [envVers.FRONTEND_URL, envVers.BETTER_AUTH_URL, "http://localhost:3000", "http://localhost:5000"],
    credentials : true,
    methods : ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders : ["Content-Type", "Authorization"]
}))
app.use("/api/auth",toNodeHandler(auth)) //better auth google login
//
// Enable URL-encoded form data parsing
app.use(express.urlencoded({ extended: true }));

// Middleware to parse JSON bodies
app.use(express.json());
app.use(cookieParser())
app.use(express.urlencoded({ extended: true }));

app.use("/api/v1",IndexRouters)
//

// app.use('/api/v1/specialties', SpecialtyRoutes);
//
//gloval error handler
interface TErrorSources{
    path:string;
    message:string;
}

// app.use((err:any,req:Request,res:Response,next:NextFunction)=>{
//     if(envVers.NODE_ENV==='development'){
//           console.log("Error From Global ERROR",err)
//     }
// //zod error start
//     const errorSource: TErrorSources[]=[]
//     let statusCode ;
//     let message = "Internal server Error1";

//     if (err instanceof z.ZodError){
//         statusCode =400;
//         message= "Zod validation Error";
//         err.issues.forEach(issue=>{
//             errorSource.push({
//                 path: issue.path.join(" => ") || "unknown",
//                 message: issue.message as  string
//             })
           
//         })
//     }
//     // zod end
//     res.status(500).json({
//         success:false,
//         message:'Internal Server Error',
//         error:envVers.NODE_ENV==='development'?err:undefined,
//         errorSource
//     })
// })
//not found page global

app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  if (envVers.NODE_ENV === "development") {
    console.log("Error From Global ERROR", err);
  }

  const errorSource: TErrorSources[] = [];
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error";

  if (err instanceof z.ZodError) {
    statusCode = 400;
    message = "Zod validation Error";
    err.issues.forEach((issue) => {
      errorSource.push({
        path: issue.path.join(" => ") || "unknown",
        message: issue.message as string,
      });
    });
  } else if (err instanceof Error) {
    // Check for auth keywords if no statusCode is attached
    if (message.toLowerCase().includes("unauthorized") || message.toLowerCase().includes("accesstoken")) {
      statusCode = 401;
    } else if (message.toLowerCase().includes("forbidden") || message.toLowerCase().includes("forbodden")) {
      statusCode = 403;
    }

    errorSource.push({
      path: "",
      message: err.message,
    });
  }

  res.status(statusCode).json({
    success: false,
    message,
    error: envVers.NODE_ENV === "development" ? { name: err.name, message: err.message } : undefined,
    errorSource,
  });
});


app.use((req:Request,res:Response)=>{
    
    res.status(404).json({
        success:false,
        message:`Route Not Found`,
        // message:`Route Not Found at ${req.originalUrl}`,
    
    })
})
export default app;