import { runCleanupUploadsJob } from "./cleanupUploadsJob.js";
import { runEmailRetryJob } from "./emailRetryJob.js";
import { runExpiredReservationJob } from "./expiredReservationJob.js";

const timers = [];

export const startBackgroundJobs = () => {
  timers.push(setInterval(runEmailRetryJob, 5 * 60 * 1000));
  timers.push(setInterval(runExpiredReservationJob, 30 * 60 * 1000));
  timers.push(setInterval(runCleanupUploadsJob, 60 * 60 * 1000));
};

export const stopBackgroundJobs = () => {
  while (timers.length > 0) {
    clearInterval(timers.pop());
  }
};
