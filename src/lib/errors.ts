export class AppError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = new.target.name;
  }
}

export class NotFoundError extends AppError {}
export class ForbiddenError extends AppError {}
export class ValidationError extends AppError {}
export class ConflictError extends AppError {}
