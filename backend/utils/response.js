// Standardized API Response Helper
export const sendResponse = (res, statusCode, success, message, data = null, meta = null) => {
  const response = {
    success,
    message,
  };

  if (data !== null) {
    response.data = data;
  }

  if (meta !== null) {
    response.meta = meta;
  }

  return res.status(statusCode).json(response);
};

// Success Response
export const successResponse = (res, message, data = null, statusCode = 200, meta = null) => {
  return sendResponse(res, statusCode, true, message, data, meta);
};

// Error Response
export const errorResponse = (res, message, statusCode = 500, data = null) => {
  return sendResponse(res, statusCode, false, message, data);
};
