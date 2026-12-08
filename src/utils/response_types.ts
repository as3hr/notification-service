import type { Response } from "express";

export interface ServiceResponse {
  data?: unknown;
  error?: string;
  statusCode?: number;
}

export const sendSuccess = (
  res: Response,
  message: string,
  data?: unknown,
  statusCode: number = 200,
) => {
  const response = {
    success: true,
    message,
    statusCode,
    data: data || {},
  };
  return res.status(statusCode).json(response);
};

export const sendError = (
  res: Response,
  message: string,
  statusCode: number = 500,
  data?: unknown,
) => {
  const response = {
    success: false,
    message,
    statusCode,
    data: data || {},
  };
  return res.status(statusCode).json(response);
};