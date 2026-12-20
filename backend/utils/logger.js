import winston from "winston";
import path from "path";
import fs from "fs";

const logsDir = "logs";
try {
  if (!fs.existsSync(logsDir)) fs.mkdirSync(logsDir, { recursive: true });
} catch (err) {
  console.warn("Could not create logs directory:", err.message);
}

const { combine, timestamp, printf, colorize, errors } = winston.format;

const logFormat = printf(({ level, message, timestamp, stack }) => {
  return `${timestamp} [${level}]: ${stack || message}`;
});

const fileTransports = [];
try {
  fileTransports.push(
    new winston.transports.File({
      filename: path.join(logsDir, "error.log"),
      level: "error",
      maxsize: 5 * 1024 * 1024,
      maxFiles: 5,
      tailable: true,
    }),
    new winston.transports.File({
      filename: path.join(logsDir, "combined.log"),
      maxsize: 10 * 1024 * 1024,
      maxFiles: 5,
      tailable: true,
    })
  );
} catch (err) {
  console.warn("File logging disabled:", err.message);
}

const logger = winston.createLogger({
  level: process.env.NODE_ENV === "production" ? "warn" : "debug",
  format: combine(
    timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
    errors({ stack: true }),
    logFormat
  ),
  transports: fileTransports.length ? fileTransports : [new winston.transports.Console()],
  exitOnError: false,
});

if (process.env.NODE_ENV === "production" && fileTransports.length) {
  logger.add(
    new winston.transports.Console({
      format: combine(timestamp({ format: "HH:mm:ss" }), errors({ stack: true }), logFormat),
    })
  );
}

// In development also log to console with color
if (process.env.NODE_ENV !== "production") {
  logger.add(
    new winston.transports.Console({
      format: combine(colorize(), timestamp({ format: "HH:mm:ss" }), errors({ stack: true }), logFormat),
    })
  );
}

export default logger;
