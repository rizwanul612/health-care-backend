import { Request, Response } from "express";
import { doctorServices } from "./doctor.service";

const getdoctorController =async(req:Request,res:Response)=>{
    try{
      const doctor=await doctorServices.getAllDoctors();
      res.status(200).json ({
        success:true,
        message:`doctor fetch successfull`,
        data:doctor
      })
    } catch(error:any){
          res.status(500).json({
            success:false,
            message: 'Failed To Fetch Doctor',
            error:error.message
          })
    }
  
}

export const doctorControllrts ={
    getdoctorController
}