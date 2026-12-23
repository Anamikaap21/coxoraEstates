import * as reportService from "../services/reportService.js";
import { sendSuccess } from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getReport = asyncHandler(async (req, res) => {
  const type = req.query.type || "bookings";
  const rows = await reportService.generateReportData(type, req.query);

  if (req.query.format === "csv") {
    const csv = reportService.convertRowsToCsv(rows);
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="coxora-${type}-report.csv"`
    );
    return res.send(csv);
  }

  return sendSuccess(res, 200, { type, count: rows.length, rows }, "Report generated");
});
