class AppError extends Error{
    constructor(message, statusCode = 500){
        super(message)
        this.statusCode = statusCode;
        this.isOperational = true;
    }
}

class BadRequestError extends AppError{
    constructor(message="bad request"){
        super(message, 400);
    }
}

class UnauthorizedError extends AppError{
    constructor(message="unauthorized"){
        super (message, 401);
    }
}

class ForbiddenError extends AppError {
    constructor(message = "forbidden"){
        super(message, 404);
    }
}

class NotFoundError extends AppError {
    constructor(message = "not found"){
        super(message, 404);
    }
}

module.exports = {
    AppError,
    BadRequestError,
    UnauthorizedError,
    ForbiddenError,
    NotFoundError
}