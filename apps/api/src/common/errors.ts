import { FastifyError, FastifyReply, FastifyRequest } from 'fastify';

export class HttpError extends Error {
  public readonly statusCode: number;
  public readonly errors?: Record<string, string[] | undefined>;

  constructor(
    statusCode: number,
    message: string,
    name?: string,
    errors?: Record<string, string[] | undefined>
  ) {
    super(message);
    this.statusCode = statusCode;
    this.name = name || 'HttpError';
    this.errors = errors;
  }
}

export class BadRequestError extends HttpError {
  constructor(message: string, errors?: Record<string, string[] | undefined>) {
    super(400, message, 'BadRequestException', errors);
  }
}

export class UnauthorizedError extends HttpError {
  constructor(message = 'Unauthorized') {
    super(401, message, 'UnauthorizedException');
  }
}

export class NotFoundError extends HttpError {
  constructor(message = 'Resource not found') {
    super(404, message, 'NotFoundException');
  }
}

export function problemDetailsErrorHandler(
  error: FastifyError | HttpError | Error,
  request: FastifyRequest,
  reply: FastifyReply
) {
  const status =
    error instanceof HttpError
      ? error.statusCode
      : typeof (error as FastifyError).statusCode === 'number'
        ? (error as FastifyError).statusCode!
        : 500;

  const title = status === 500 ? 'Internal Server Error' : error.name || 'HTTP Error';
  const detail = error.message || 'An unexpected error occurred processing your request.';
  const errors = error instanceof HttpError ? error.errors : undefined;

  const problemDetails = {
    type: `https://pinnaclestride.com/errors/http-${status}`,
    title,
    status,
    detail,
    instance: request.url,
    timestamp: new Date().toISOString(),
    ...(errors ? { errors } : {}),
  };

  if (status >= 500) {
    request.log.error(error);
  }

  return reply
    .status(status)
    .header('Content-Type', 'application/problem+json')
    .send(problemDetails);
}
