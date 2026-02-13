import nodemailer from 'nodemailer';
import { config } from './config';
import { query } from '../db';

type AlertType = 'low_balance' | 'critical_balance' | 'sponsorship_created' | 'deadline_warning' | 'deadline_passed' | 'refill_needed' | 'error';
type Severity = 'info' | 'warning' | 'critical';

interface AlertOptions {
  type: AlertType;
  severity: Severity;
  message: string;
  data?: Record<string, string | number | boolean>;
}

export async function sendAlert(options: AlertOptions): Promise<void> {
  const { type, severity, message, data } = options;

  // Store alert in DB
  let sentDiscord = false;
  let sentEmail = false;

  try {
    // Send Discord webhook
    if (config.discordWebhookUrl) {
      await sendDiscordAlert(severity, message, data);
      sentDiscord = true;
    }
  } catch (err) {
    console.error('Discord alert failed:', err);
  }

  try {
    // Send email for warning/critical
    if (config.smtpHost && config.adminEmail && severity !== 'info') {
      await sendEmailAlert(severity, message, data);
      sentEmail = true;
    }
  } catch (err) {
    console.error('Email alert failed:', err);
  }

  // Record in database
  try {
    await query(
      `INSERT INTO alerts (alert_type, severity, message, data, sent_discord, sent_email)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [type, severity, message, data ? JSON.stringify(data) : null, sentDiscord, sentEmail]
    );
  } catch (err) {
    console.error('Failed to record alert:', err);
  }
}

async function sendDiscordAlert(severity: Severity, message: string, data?: Record<string, string | number | boolean>): Promise<void> {
  const colorMap = { info: 0x3498db, warning: 0xf39c12, critical: 0xe74c3c };
  const emojiMap = { info: 'ℹ️', warning: '⚠️', critical: '🚨' };

  const embed = {
    embeds: [{
      title: `${emojiMap[severity]} BetterFund Alert`,
      description: message,
      color: colorMap[severity],
      fields: data ? Object.entries(data).map(([key, value]) => ({
        name: key,
        value: String(value),
        inline: true,
      })) : [],
      timestamp: new Date().toISOString(),
    }],
  };

  await fetch(config.discordWebhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(embed),
  });
}

async function sendEmailAlert(severity: Severity, message: string, data?: Record<string, string | number | boolean>): Promise<void> {
  const transporter = nodemailer.createTransport({
    host: config.smtpHost,
    port: config.smtpPort,
    secure: config.smtpPort === 465,
    auth: { user: config.smtpUser, pass: config.smtpPass },
  });

  const dataHtml = data
    ? '<ul>' + Object.entries(data).map(([k, v]) => `<li><strong>${k}:</strong> ${v}</li>`).join('') + '</ul>'
    : '';

  await transporter.sendMail({
    from: config.emailFrom || config.smtpUser,
    to: config.adminEmail,
    subject: `[BetterFund ${severity.toUpperCase()}] ${message.slice(0, 80)}`,
    html: `<h2>${message}</h2>${dataHtml}<p><small>${new Date().toISOString()}</small></p>`,
  });
}
