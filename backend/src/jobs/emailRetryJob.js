import { retryPendingEmails } from "../services/emailService.js";
import logger from "../utils/logger.js";

export const runEmailRetryJob = async () => {
  try {
    const result = await retryPendingEmails();
    if (result.retried > 0) {
      logger.info(`Retried ${result.retried} pending emails.`);
    }
  } catch (err) {
    logger.error("Email retry job failed", { message: err.message });
  }
};
