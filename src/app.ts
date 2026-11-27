import * as Sentry from "@sentry/node";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import config from "./config/appConfig";
import { setupSwagger } from "./config/swagger";
import csrfProtection from "./middleware/CsrfProtectionMiddleware";
import errorHandler from "./middleware/errorHandler";
import appRouter from "./routes";

const app = express();

app.use(helmet());
app.disable("x-powered-by");
app.use(
    cors({
        origin: (origin, callback) => {
            // requests with no origin (like mobile apps or curl requests)
            if (!origin) return callback(null, true);

            if (config.allowedOrigins.indexOf(origin) === -1) {
                const msg =
                    "The CORS policy for this site does not allow access from the specified Origin.";
                return callback(new Error(msg), false);
            }
            return callback(null, true);
        },
        credentials: true,
    }),
);

app.use(csrfProtection);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("combined"));
app.use(cookieParser());

app.set("trust proxy", 1);
app.use("/api", appRouter);

setupSwagger(app);

Sentry.setupExpressErrorHandler(app);
app.use(errorHandler);

export default app;
