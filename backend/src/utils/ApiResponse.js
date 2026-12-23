export class ApiResponse {
  constructor(statusCode, data = null, message = "Operation completed successfully") {
    this.success = statusCode < 400;
    this.message = message;
    this.data = data;
  }
}

export const sendSuccess = (
  res,
  statusCode = 200,
  data = null,
  message = "Operation completed successfully"
) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

export default ApiResponse;
