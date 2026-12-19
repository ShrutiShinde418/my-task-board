import crypto from "node:crypto";
import { SignJWT } from "jose";
import { ZodError } from "zod";
import { v4 } from "uuid";
import ErrorResponse from "./errorResponse.js";
import constants from "./constants.js";
import { getTransactionIdFromAsyncStore } from "../middlewares/startTransaction.js";
import User from "../models/User.js";
import Constants from "./constants.js";

const ALGORITHM = "aes-256-gcm";

/**
 * Encrypts data using AES-256-GCM.
 */
export const encryptData = async function (data, key, transactionID) {
  try {
    // Always generate a unique 12-byte Initialization Vector (IV) per encryption
    logger.debug(`${transactionID} Encrypting data ${data}`);

    const secretKey = Buffer.from(key, "hex");

    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv(ALGORITHM, secretKey, iv);

    const encrypted = Buffer.concat([
      cipher.update(data, "utf8"),
      cipher.final(),
    ]);

    // Get the authentication tag to verify data integrity upon decryption
    const authTag = cipher.getAuthTag();

    // Combine IV, authTag, and encrypted data into a single storable string
    return `${iv.toString("hex")}:${authTag.toString("hex")}:${encrypted.toString("hex")}`;
  } catch (error) {
    logger.error(
      `${transactionID} error occurred while decrypting data :: ${error.message}, ${JSON.string(error)}`,
    );

    throw new ErrorResponse(Constants.DATA_VALIDATION_FAILED, 422);
  }
};

/**
 * Decrypts data using AES-256-GCM.
 */
export const decryptData = async function (
  encryptedString,
  key,
  transactionID,
) {
  try {
    logger.debug(`${transactionID} decrypting data :: ${encryptedString}`);

    const secretKey = Buffer.from(key, "hex");
    const [ivHex, authTagHex, encryptedHex] = encryptedString.split(":");

    const iv = Buffer.from(ivHex, "hex");
    const authTag = Buffer.from(authTagHex, "hex");
    const encryptedText = Buffer.from(encryptedHex, "hex");

    const decipher = crypto.createDecipheriv(ALGORITHM, secretKey, iv);
    decipher.setAuthTag(authTag);

    const decrypted = Buffer.concat([
      decipher.update(encryptedText),
      decipher.final(),
    ]);

    return decrypted.toString("utf8");
  } catch (error) {
    logger.error(
      `${transactionID} error occurred while decrypting data :: ${error.message}, ${JSON.stringify(error)}`,
    );

    throw new ErrorResponse(Constants.DATA_VALIDATION_FAILED, 422);
  }
};

/**
 * Handle and normalize validation errors.
 *
 * - If the error is already an `ErrorResponse`, it is re-thrown as-is.
 * - If the error is a `ZodError`, its issues are collected and returned
 *   as a new `ErrorResponse` with status 422.
 * - For all other errors, a generic `INTERNAL_COMMUNICATION_EXCEPTION`
 *   response is thrown with status 500.
 *
 * @function handleValidationErrors
 * @param {Error|import("zod").ZodError|ErrorResponse} error - The error thrown during validation or execution.
 *
 * @throws {ErrorResponse} Normalized error response depending on error type.
 */
export const handleValidationErrors = (error) => {
  const transactionID = getTransactionIdFromAsyncStore();

  logger.error(`${transactionID} Inside handleValidationErrors method`);

  if (error.name === "ErrorResponse") {
    throw error;
  }

  const messages = [];
  if (error instanceof ZodError) {
    for (let err of error.issues) {
      messages.push(err.message);
    }
    logger.error(`${transactionID} Error messages :: ${messages}`);

    throw new ErrorResponse(messages.join(", "), 422);
  } else {
    throw new ErrorResponse(constants.INTERNAL_COMMUNICATION_EXCEPTION, 500);
  }
};

/**
 * Checks if the user with the given ID exists in the database.
 *
 * @param {string} userId unique identifier of the user
 *
 * @returns {Promise<User>} The user document if found
 *
 * @throws {ErrorResponse} If the user does not exist
 */
export const checkIfUserExists = async (userId) => {
  const transactionID = getTransactionIdFromAsyncStore();

  logger.debug(
    `${transactionID} Checking if user with ID ${userId} exists in the DB`,
  );

  const user = await User.findById(userId);

  if (!user) {
    logger.error(`${transactionID} User does not exist, so throwing error`);

    throw new ErrorResponse(constants.SOMETHING_WENT_WRONG, 424);
  }

  return user;
};

/**
 * Generates a new JWT token and sets an encrypted cookie as the token.
 *
 * - This function generates a new JWT token with the passed userId.
 * - JWT is signed with the JWT secret and claims are added
 * - Token is encrypted with the AES key and set as a cookie.
 *
 * @function generateTokenAndSetCookie
 * @async
 * @param {Object} res - Express response object
 * @param {String} userId - User's unique ID in MongoDB
 *
 * @throws {Error} If generating the new JWT fails, or for any other error
 */
export const generateTokenAndSetCookie = async (res, userId) => {
  try {
    const transactionID = getTransactionIdFromAsyncStore();

    logger.debug(
      `${transactionID} Generating a new JWT token and setting it as a cookie for user with ID ${userId}`,
    );

    const now = Math.floor(Date.now() / 1000);
    const token = await new SignJWT({
      id: userId,
    })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt(now)
      .setNotBefore(now)
      .setExpirationTime(process.env.TOKEN_EXPIRY)
      .setIssuer(process.env.ISSUER)
      .setSubject(userId)
      .setJti(v4())
      .sign(new TextEncoder().encode(process.env.JWT_SECRET));

    res.cookie(
      process.env.NODE_ENV === "prod" ? "__Host-session_id" : "auth_session",
      await encryptData(token, process.env.AES_KEY, transactionID),
      {
        httpOnly: true,
        path: "/",
        secure: process.env.NODE_ENV === "prod",
        // sameSite: process.env.NODE_ENV === "prod" ? "none" : "strict",
        sameSite: process.env.NODE_ENV === "prod" ? "none" : "lax",
        maxAge: Number(process.env.TOKEN_EXPIRY[0]) * 24 * 60 * 60 * 1000,
      },
    );

    logger.debug(
      `${transactionID} Token generated successfully and set as a cookie`,
    );
  } catch (error) {
    throw error;
  }
};
