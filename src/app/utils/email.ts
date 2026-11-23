import nodemailer from "nodemailer";
import { envVers } from "../../config/env";
//import { AppError } from "../../customErrorHandler/throwError";
import path from "path";
import ejs from "ejs"
import AppError from "../../customErrorHandler/throwError";


// Create a transporter using SMTP
const transporter = nodemailer.createTransport({
  host: envVers.EMAIL_SENDER_SMTP_HOST,
  port: Number(envVers.EMAIL_SENDER_SMTP_PORT),
  secure: true, // use STARTTLS (upgrade connection to TLS after connecting)
  auth: {
    user: envVers.EMAIL_SENDER_SMTP_USER,
    pass: envVers.EMAIL_SENDER_SMTP_PASS,
  },
});

interface SendEmailOptions {
    to: string;
    subject: string;
    templateName: string;
    templateData: Record<string, any>;
    attachments?: {
        filename: string;
        content: Buffer | string;
        contentType: string;
    }[]
}

export const sendEmail = async ({subject, templateData, templateName, to, attachments} : SendEmailOptions) => {
   
    
    try {
        const templatePath = path.resolve(process.cwd(), `src/app/templates/${templateName}.ejs`);

        const html = await ejs.renderFile(templatePath, templateData);

        const info = await transporter.sendMail({
            from: envVers.EMAIL_SENDER_SMTP_FROM,
            to : to,
            subject : subject,
            html : html,
            attachments: attachments?.map((attachment) => ({
                filename: attachment.filename,
                content: attachment.content,
                contentType: attachment.contentType,
            }))
        })

        console.log(`Email sent to ${to} : ${info.messageId}`);
    } catch (error : any) {
        console.log("Email Sending Error", error.message);
        throw new AppError(401, "Failed to send email");
    }
}