import "dotenv/config";
import app from "./app.js";

const port = Number.parseInt(process.env.PORT || "4000", 10);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be a valid TCP port between 1 and 65535.");
}

const server = app.listen(port, () => {
    console.log(`OpenBiz API is listening on http://localhost:${port}`);
});

function shutdown(signal) {
    console.log(`${signal} received. Closing OpenBiz API...`);
    server.close((error) => {
        if (error) {
            console.error("Error while closing the server:", error);
            process.exit(1);
        }
        process.exit(0);
    });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
