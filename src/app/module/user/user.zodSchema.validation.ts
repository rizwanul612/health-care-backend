import z from "zod";
import { Gender } from "../../../generated/prisma/enums";

export const createDoctorZodSchema =z.object({
    password:z.string("password is requred").min(6,"atleast 6").max(20),
    doctor:z.object({
      name:z.string("name is requred").min(3,"atleast 3").max(20),
      email:z.email("Invalid email address"),
      profilePhoto: z.string("contact Number is requred").min(6,"atleast 6").max(20),
      contactNumber: z.string("pass is requred").min(11,"atleast 11").max(14),
      address: z.string("Address is requred").min(10,"atleast 10").max(100).optional(),
      registrationNumber:z.string("registrationNumber is requred"),
      experiance:z.int("experiance must be an integer").nonnegative("it can not be negitave").optional(),
      gender: z.enum([Gender.MALE,Gender.FEMALE],"either male or female"),
      appointmentFee: z.number("Appointment fee must be a number").nonnegative("it can not be negitive"),
      qualification: z.string("qualification is requred").min(2,"atleast 2").max(20),
      currentWorkingPlace: z.string("currentWorkingPlace is requred").min(2,"atleast 2").max(20),
      designation: z.string("designation is requred").min(2,"at least 2").max(20),
      
    }),
    doctorSpecialty:z.array(z.uuid(),"Speciality is an array").min(1,"at lest 1 id requred").max(20)

})