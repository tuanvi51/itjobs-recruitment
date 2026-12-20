import nodemailer from "nodemailer";

export const sendMail = async (email: string, subject: string, content: string): Promise<boolean> => {
  if (!process.env.EMAIL_USERNAME || !process.env.EMAIL_PASSWORD) {
    console.log(`[Mail skipped - missing EMAIL config] To: ${email} | Subject: ${subject}`);
    return false;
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

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("Email sent:", info.response);
    return true;
  } catch (error: any) {
    console.log("Mail Error:", error?.message || error);
    return false;
  }
};
