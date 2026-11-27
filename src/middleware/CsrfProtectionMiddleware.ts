import { NextFunction, Request, Response } from "express";
import { ForbiddenError } from "../errors";

const STATE_CHANGING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);
const CSRF_HEADER = "X-CSRF-Protection";
const CSRF_HEADER_VALUE = "1";

export default function csrfProtection(
    req: Request,
    _res: Response,
    next: NextFunction,
) {
    if (!STATE_CHANGING_METHODS.has(req.method)) {
        next();
        return;
    }

    if (req.get(CSRF_HEADER) !== CSRF_HEADER_VALUE) {
        throw new ForbiddenError(
            `The ${CSRF_HEADER} header is required for this request`,
        );
    }

    next();
}
