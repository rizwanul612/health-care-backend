import { NextFunction, Request, Response } from "express";
import z from "zod";

export const zodMiddlewareValidateRequest =(zodSchema:z.ZodObject)=>{
    return(req:Request,res:Response,next:NextFunction)=>{
        const parseResult=zodSchema.safeParse(req.body)
        if(!parseResult.success){
            next(parseResult.error)
        }
        //jdi data er vitore onno fild er input kora hoi tahole
        //  sanitizing data req.body er vitore parseresult.data dia dbo
        req.body=parseResult.data;

        next()
    }
}