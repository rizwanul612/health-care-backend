import { prisma } from "../../lib/prisma";
import { IUpdateDoctorPayload } from "./doctor.interface";

const getAllDoctors= async ()=>{
    const doctor = prisma.doctor.findMany({
        include:{
            user:true,
            doctorSpecialty:{
                include:{
                    specialty:true
                }
            }
        }
    })
    return doctor
}
export const doctorServices= {
    getAllDoctors
} 