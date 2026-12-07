import nodemailer from "nodemailer";

export const sendMail = (email: string, subject: string, content: string): void => {
  if (!process.env.EMAIL_USERNAME || !process.env.EMAIL_PASSWORD) {
    console.log(`[Mail skipped - missing EMAIL config] To: ${email} | Subject: ${subject}`);
    return;
  }

  const secure = process.env.EMAIL_SECURE === "true";

  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: secure ? 465 : 587,
    secure: secure,
    auth: {
      user: process.env.EMAIL_USERNAME,
      pass: process.env.EMAIL_PASSWORD,
    },
  });

  const mailOptions = {
    from: process.env.EMAIL_USERNAME,
    to: email,
    subject: subject,
    html: content,
  };

  transporter.sendMail(mailOptions, (error, info) => {
    if (error) {
      console.log("Mail Error:", error.message);
    } else {
      console.log("Email sent:", info.response);
    }
  });
};
