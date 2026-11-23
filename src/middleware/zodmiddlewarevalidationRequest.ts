import { NextFunction, Request, Response } from "express";
import z from "zod";

export const zodMiddlewareValidateRequest =(zodSchema:z.ZodObject)=>{
    return(req:Request,res:Response,next:NextFunction)=>{
        //file upload er somoy data parse korte hoi
        if(req.body.data){
            req.body= JSON.parse(req.body.data)
        }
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