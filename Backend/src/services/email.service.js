import nodemailer from "nodemailer";
import { google } from "googleapis";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

let transporter = null;

export async function initializeEmailTransport() {
  if (transporter) return transporter;

  const hasOAuth = process.env.GOOGLE_CLIENT_ID && 
                   process.env.GOOGLE_CLIENT_SECRET && 
                   process.env.GOOGLE_REFRESH_TOKEN;

  if (hasOAuth) {
    const oAuth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI || "https://developers.google.com/oauthplayground"
    );
    oAuth2Client.setCredentials({ refresh_token: process.env.GOOGLE_REFRESH_TOKEN });

    transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        type: "OAuth2",
        user: process.env.MAIL_USER,
        clientId: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        refreshToken: process.env.GOOGLE_REFRESH_TOKEN,
      },
    });
  } else {
    transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
      },
    });
  }

  return transporter;
}

export async function sendEmailReminder(user, concert) {
  const transport = await initializeEmailTransport();
  
  const formattedDate = new Date(concert.date || concert.startsAt).toLocaleString("pt-PT", {
    dateStyle: "full",
    timeStyle: "short",
  });

  const subject = `Lembrete: Concerto ${concert.title} em 3 dias`;

  const textBody = `Olá ${user.username},

Lembrete: o concerto "${concert.title}" será em ${formattedDate} no ${concert.location}.

Até lá,
Coisa Mansa`;

  const htmlBody = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .email-container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .logo { text-align: center; margin-bottom: 30px; }
    .logo img { max-width: 200px; height: auto; }
    .content { background-color: #f9f9f9; padding: 20px; border-radius: 8px; }
    .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
  </style>
</head>
<body>
  <div class="email-container">
    <div class="logo">
      <img src="cid:logo" alt="Coisa Mansa">
    </div>
    <div class="content">
      <p>Olá <strong>${user.username}</strong>,</p>
      <p>Lembrete: o concerto "<strong>${concert.title}</strong>" será em <strong>${formattedDate}</strong> no <strong>${concert.location}</strong>.</p>
      <p>Até lá!</p>
    </div>
    <div class="footer">
      <p>Coisa Mansa - Associação Cultural</p>
    </div>
  </div>
</body>
</html>`;

  const mailOptions = {
    from: `"Coisa Mansa" <${process.env.MAIL_USER}>`,
    to: user.email,
    subject,
    text: textBody,
    html: htmlBody,
    attachments: [
      {
        filename: 'logo.png',
        path: path.join(__dirname, '../../uploads/logo.png'),
        cid: 'logo' // mesmo cid usado no src="cid:logo" no HTML
      }
    ]
  };

  try {
    const info = await transport.sendMail(mailOptions);
    console.log(`Email enviado para ${user.email} | messageId: ${info.messageId}`);
    return info;
  } catch (err) {
    console.error(`Erro ao enviar email para ${user.email}:`, err?.message || err);
    throw err;
  }
}

export async function verifyEmailTransport() {
  const transport = await initializeEmailTransport();
  try {
    await transport.verify();
    console.log("Transportador SMTP verificado com sucesso.");
    return true;
  } catch (err) {
    console.error("Falha ao verificar transportador SMTP:", err);
    return false;
  }
}
