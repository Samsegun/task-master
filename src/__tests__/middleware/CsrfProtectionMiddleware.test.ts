import { NextFunction, Request, Response } from "express";
import { ForbiddenError } from "../../errors";
import csrfProtection from "../../middleware/CsrfProtectionMiddleware";

describe("CSRF protection middleware", () => {
    const makeRequest = (method: string, headerValue?: string) =>
        ({
            method,
            get: jest.fn().mockReturnValue(headerValue),
        }) as unknown as Request;

    it.each(["POST", "PUT", "PATCH", "DELETE"])(
        "rejects %s requests without the protection header",
        (method) => {
            const req = makeRequest(method);
            const next = jest.fn() as NextFunction;

            expect(() =>
                csrfProtection(req, {} as Response, next),
            ).toThrow(ForbiddenError);
            expect(next).not.toHaveBeenCalled();
        },
    );

    it.each(["POST", "PUT", "PATCH", "DELETE"])(
        "allows %s requests with the protection header",
        (method) => {
            const req = makeRequest(method, "1");
            const next = jest.fn() as NextFunction;

            csrfProtection(req, {} as Response, next);

            expect(next).toHaveBeenCalledTimes(1);
        },
    );

    it("rejects state-changing requests with an invalid protection header", () => {
        const req = makeRequest("POST", "invalid");
        const next = jest.fn() as NextFunction;

        expect(() =>
            csrfProtection(req, {} as Response, next),
        ).toThrow(ForbiddenError);
        expect(next).not.toHaveBeenCalled();
    });

    it("does not require the protection header for GET requests", () => {
        const req = makeRequest("GET");
        const next = jest.fn() as NextFunction;

        csrfProtection(req, {} as Response, next);

        expect(next).toHaveBeenCalledTimes(1);
    });
});
