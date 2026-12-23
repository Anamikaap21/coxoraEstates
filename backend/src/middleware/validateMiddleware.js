import mongoose from "mongoose";
import ApiError from "../utils/ApiError.js";

export const validate = (schema, source = "body") => {
  return (req, _res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const errors = {};
      for (const issue of result.error.issues) {
        const key = issue.path.length > 0 ? issue.path.join(".") : "form";
        if (!errors[key]) {
          errors[key] = issue.message;
        }
      }
      return next(
        new ApiError(400, "Please correct the highlighted fields.", errors)
      );
    }
    req[source] = result.data;
    next();
  };
};

export const validateObjectId = (paramName = "id") => {
  return (req, _res, next) => {
    const val = req.params?.[paramName];
    if (!val || !mongoose.Types.ObjectId.isValid(val)) {
      return next(
        new ApiError(400, `Invalid identifier format for ${paramName}`, {
          [paramName]: "Invalid identifier format.",
        })
      );
    }
    next();
  };
};

export default validate;
