import { addHours, addMinutes, format } from "date-fns";
import { Prisma, Schedule } from "../../../generated/prisma/client";
import { IQueryParams } from "../../interfaces/query.interface";
import { prisma } from "../../lib/prisma";
import { QueryBuilder } from "../../utils/QueryBuilder";
import { scheduleFilterableFields, scheduleIncludeConfig, scheduleSearchableFields } from "./schedule.constant";
import { ICreateSchedulePayload, IUpdateSchedulePayload } from "./schedule.interface";
import { convertDateTime } from "./schedule.utils";


// ধরুন, ইনপুট (payload) হিসেবে নিচের তথ্যগুলো দেওয়া হলো:
// • startDate: "2026-11-21"
// • endDate: "2026-11-22"
// • startTime: "10:00" (সকাল ১০টা)
// • endTime: "11:00" (সকাল ১১টা)

const createSchedule = async (payload: ICreateSchedulePayload) =>{
    const { startDate, endDate, startTime, endTime } = payload;

    const interval = 30;
     // ২. প্রতিটি স্লটের সময়ের ব্যবধান (৩০ মিনিট) নির্ধারণ করা হলো। পরবর্তীতে সময়ের সাথে এই ৩০ মিনিট যোগ করে করে নতুন স্লট বানানো হবে।
     // ৩. সাধারণ টেক্সট ("2026-11-21") কে জাভাস্ক্রিপ্টের Date অবজেক্টে রূপান্তর করা হলো, যাতে দিনের হিসাব করা যায়
    const currentDate = new Date(startDate); // 2026-11-21
    const lastDate = new Date(endDate);       // 2026-11-22
// ৪. নতুন তৈরি হওয়া সব শিডিউল জমা রাখার জন্য একটি খালি অ্যারে নেওয়া হলো
    const schedules = [];
 // ৫. আউটার লুপ (Outer Loop): শুরুর তারিখ (২১ তারিখ) থেকে শেষ তারিখ (২২ তারিখ) পর্যন্ত প্রতিদিন চলবে

    while (currentDate <= lastDate) {
    // ৬. বর্তমান তারিখের সাথে শুরুর ঘণ্টা ও মিনিট যোগ করে পূর্ণ শুরুর সময় তৈরি করা হচ্ছে
    // যেমন: "2026-11-21" এর সাথে "10" ঘণ্টা এবং "00" মিনিট যোগ হয়ে হবে -> 2026-11-21 10:00:00
    
        const startDateTime = new Date(
            addMinutes(
                addHours(
                    `${format(currentDate, "yyyy-MM-dd")}`, //সংশোধিত: ইনডেক্স [1] দিয়ে মিনিট ("00") নেওয়া হলো
                    Number(startTime.split(":")[0])  //ইনডেক্স [0] দিয়ে ঘণ্টা ("10") নেওয়া হলো
                ),
                Number(startTime.split(":")[1])      //সংশোধিত: ইনডেক্স [1] দিয়ে মিনিট ("00") নেওয়া হলো
            )
        );
// ৭. একইভাবে বর্তমান তারিখের সাথে শেষ ঘণ্টা ও মিনিট যোগ করে পূর্ণ শেষ সময় তৈরি করা হচ্ছে
    // যেমন: "2026-11-21" এর সাথে "11" ঘণ্টা এবং "00" মিনিট যোগ হয়ে হবে -> 2026-11-21 11:00:00
        const endDateTime = new Date(
            addMinutes(
                addHours(
                    `${format(currentDate, "yyyy-MM-dd")}`,
                    Number(endTime.split(":")[0])
                ),
                Number(endTime.split(":")[1])
            )
        );
// ৮. ইনার লুপ (Inner Loop): ঐ দিনের শুরুর সময় (10:00) থেকে শেষ সময়ের (11:00) আগ পর্যন্ত ৩০ মিনিট পরপর স্লট কাটবে
        while (startDateTime < endDateTime) {
// ৯. স্লটের শুরুর সময় (10:00) এবং ৩০ মিনিট পরের শেষ সময়কে (10:30) ডাটাবেজের ফরম্যাটে (যেমন UTC) রূপান্তর করা হলো
//ধরুন, লুপের প্রথম ধাপে startDateTime হলো: 2026-11-21 10:00:00 (সকাল ১০টা) এবং interval হলো 30।
//UTC ফরম্যাটে রূপান্তর করলো। (যেমন ঢাকা সময় 10:00 AM হলে UTC অনুযায়ী সেটি ভোর 04:00 AM অর্থাৎ 2026-11-21T04:00:00.000Z হতে পারে
            const s = await convertDateTime(startDateTime);
            const e = await convertDateTime(addMinutes(startDateTime, interval));
// ১০. ডাটাবেজে সেভ করার জন্য শিডিউল অবজেক্ট সাজানো হলো
            const scheduleData = {
                startDateTime: s,
                endDateTime: e
            }
 // ১১. Prisma দিয়ে ডাটাবেজে চেক করা হচ্ছে এই নির্দিষ্ট তারিখ ও সময়ের স্লট আগে থেকেই তৈরি আছে কি না
            const existingSchedule = await prisma.schedule.findFirst({
                where: {
                    startDateTime: scheduleData.startDateTime,
                    endDateTime: scheduleData.endDateTime
                }
            })
// ১২. যদি ডাটাবেজে স্লটটি না থাকে (!existingSchedule), তবেই নতুন করে তৈরি (Create) করা হবে
            if (!existingSchedule) {
                const result = await prisma.schedule.create({
                    data: scheduleData
                })
                // ১৩. নতুন তৈরি হওয়া স্লটটি রিটার্ন করার জন্য schedules অ্যারেতে জমা রাখা হলো
                console.log(result);
                schedules.push(result);
            }
// ১৪. পরবর্তী স্লটের জন্য বর্তমান শুরুর সময়ের সাথে ৩০ মিনিট (interval) যোগ করা হলো
      // ১ম বার শেষে 10:00 বদলে 10:30 হবে, এবং ২য় বার শেষে 11:00 হবে (তখন ইনার লুপ থামবে)
            startDateTime.setMinutes(startDateTime.getMinutes() + interval)
        }
// ১৫. ঐ দিনের সব স্লট তৈরি শেষ হলে, পরের দিনে যাওয়ার জন্য তারিখের সাথে ১ দিন যোগ করা হলো
    // ২১ তারিখ বদলে ২২ তারিখ হবে, এবং ২২ তারিখের কাজ শেষে ২৩ তারিখ হলে আউটার লুপ থামবে
        currentDate.setDate(currentDate.getDate() + 1);
    }
 // ১৬. সবশেষে ২ দিনের মোট ৪টি নতুন তৈরি হওয়া শিডিউলের তালিকা রিটার্ন করা হলো
    return schedules;
}




const getAllSchedules = async (query : IQueryParams) => {
    const queryBuilder = new QueryBuilder<Schedule, Prisma.ScheduleWhereInput, Prisma.ScheduleInclude>(
        prisma.schedule,
        query,
        {
            searchableFields: scheduleSearchableFields,
            filterableFields:scheduleFilterableFields
        }
    )

    const result = await queryBuilder
    .search()
    .filter()
    .paginate()
    .dynamicInclude(scheduleIncludeConfig)
    .sort()
    .fields()
    .execute();

    return result;
}

const getScheduleById = async (id: string) => {
    const schedule = await prisma.schedule.findUnique({
        where: {
            id: id
        }
    });
    return schedule;
}

// refactoring - doctor's appointment or booked slot conflict check
const updateSchedule = async (id: string, payload: IUpdateSchedulePayload) => {
    const { startDate, endDate, startTime, endTime } = payload;
    const startDateTime = new Date(
        addMinutes(
            addHours(
                `${format(new Date(startDate), 'yyyy-MM-dd')}`,
                Number(startTime.split(':')[0])
            ),
            Number(startTime.split(':')[1])
        )
    );

    const endDateTime = new Date(
        addMinutes(
            addHours(
                `${format(new Date(endDate), 'yyyy-MM-dd')}`,
                Number(endTime.split(':')[0])
            ),
            Number(endTime.split(':')[1])
        )
    );

    const updatedSchedule = await prisma.schedule.update({
        where: {
            id: id
        },
        data: {
            startDateTime: startDateTime,
            endDateTime: endDateTime
        }
    });

    return updatedSchedule;
}

const deleteSchedule = async (id: string) => {
    await prisma.schedule.delete({
        where: {
            id: id
        }
    });
    return true;
}

export const ScheduleService = {
    createSchedule,
    getAllSchedules,
    getScheduleById,
    updateSchedule,
    deleteSchedule
}