import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

const app = express();

const allowedOrigins = (process.env.CORS_ORIGINS || "http://localhost:5500,http://127.0.0.1:5500")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

app.disable("x-powered-by");
app.use(helmet());
app.use(cors({
    origin(origin, callback) {
        // Requests without an Origin header (for example health checks) are allowed.
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }
        return callback(new Error("Origin is not allowed by CORS."));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));
app.use(express.json({ limit: "100kb" }));

app.use("/api/", rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: {
        error: {
            code: "RATE_LIMITED",
            message: "Too many requests. Please try again later."
        }
    }
}));

app.get("/api/v1/health", (_request, response) => {
    response.status(200).json({
        status: "ok",
        service: "openbiz-automations-api",
        version: "0.1.0",
        timestamp: new Date().toISOString()
    });
});

app.use("/api", (_request, response) => {
    response.status(404).json({
        error: {
            code: "ROUTE_NOT_FOUND",
            message: "The requested API route was not found."
        }
    });
});

app.use((error, _request, response, _next) => {
    if (error.message === "Origin is not allowed by CORS.") {
        return response.status(403).json({
            error: {
                code: "CORS_ORIGIN_DENIED",
                message: "This website is not allowed to access the API."
            }
        });
    }

    if (error instanceof SyntaxError && "body" in error) {
        return response.status(400).json({
            error: {
                code: "INVALID_JSON",
                message: "Request body must contain valid JSON."
            }
        });
    }

    console.error("Unhandled API error:", error);
    return response.status(500).json({
        error: {
            code: "INTERNAL_SERVER_ERROR",
            message: "An unexpected server error occurred."
        }
    });
});

export default app;
