import { env, isSmtpConfigured } from "../config/env.js";
import { getMailerTransporter } from "../config/mailer.js";
import EmailJob from "../models/EmailJob.js";
import logger from "../utils/logger.js";

export const sendEmail = async ({
  to,
  subject,
  html,
  templateName,
  idempotencyKey = undefined,
}) => {
  if (!to) {
    return { delivered: false, status: "skipped", reason: "No recipient email" };
  }

  if (idempotencyKey) {
    const existing = await EmailJob.findOne({ idempotencyKey });
    if (existing && existing.status === "sent") {
      return {
        delivered: true,
        status: "sent",
        messageId: existing.messageId,
        idempotentHit: true,
      };
    }
  }

  const job = await EmailJob.create({
    to,
    subject,
    html,
    templateName,
    idempotencyKey,
    status: isSmtpConfigured() ? "pending" : "pending_config",
  });

  if (!isSmtpConfigured()) {
    logger.warn("Email queued as pending_config (SMTP not configured)", {
      to,
      templateName,
      jobId: job._id,
    });
    return {
      delivered: false,
      status: "pending_config",
      jobId: job._id,
      reason: "SMTP credentials are not configured",
    };
  }

  const transporter = getMailerTransporter();
  try {
    job.attempts += 1;
    const info = await transporter.sendMail({
      from: `"${env.smtp.fromName}" <${env.smtp.fromEmail}>`,
      to,
      subject,
      html,
    });

    job.status = "sent";
    job.sentAt = new Date();
    job.messageId = info.messageId || "";
    await job.save();

    return {
      delivered: true,
      status: "sent",
      messageId: info.messageId,
      jobId: job._id,
    };
  } catch (err) {
    job.status = "failed";
    job.lastError = err.message;
    await job.save();

    logger.error("Email delivery failed", {
      to,
      templateName,
      error: err.message,
    });

    return {
      delivered: false,
      status: "failed",
      jobId: job._id,
      reason: err.message,
    };
  }
};

export const retryPendingEmails = async () => {
  if (!isSmtpConfigured()) return { retried: 0 };

  const jobs = await EmailJob.find({
    status: { $in: ["pending", "failed"] },
    $expr: { $lt: ["$attempts", "$maxAttempts"] },
  }).limit(20);

  const transporter = getMailerTransporter();
  let retried = 0;

  for (const job of jobs) {
    try {
      job.attempts += 1;
      const info = await transporter.sendMail({
        from: `"${env.smtp.fromName}" <${env.smtp.fromEmail}>`,
        to: job.to,
        subject: job.subject,
        html: job.html,
      });
      job.status = "sent";
      job.sentAt = new Date();
      job.messageId = info.messageId || "";
      job.lastError = "";
      await job.save();
      retried += 1;
    } catch (err) {
      job.status = "failed";
      job.lastError = err.message;
      await job.save();
    }
  }

  return { retried };
};
