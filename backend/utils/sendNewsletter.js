import nodemailer from "nodemailer";
import Newsletter from "../models/newsletter.js";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendNewsletter = async (subject, content) => {
  try {
    const subscribers = await Newsletter.find();

    const emails = subscribers.map((s) => s.email);

    if (emails.length === 0) return;

    await transporter.sendMail({
      from: `"FIT & CO" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER,
      bcc: emails,
      subject,
      html: content,
    });

    console.log("Newsletter sent");
  } catch (error) {
    console.error("Newsletter error:", error);
  }
};