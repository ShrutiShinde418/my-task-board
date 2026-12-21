import { getTransactionIdFromAsyncStore } from "../middlewares/startTransaction.js";
import ErrorResponse from "../utils/errorResponse.js";
import { compactVerify, jwtVerify } from "jose";
import { decryptData } from "../utils/helperMethods.js";
import Constants from "../utils/constants.js";

/**
 * Common service function to verify JWT tokens
 *
 * - if the JWT token passed as a cookie is not sent in the headers, then the function returns false.
 * - if shouldRefreshToken is true, then only the signature is verified
 * - if it is false, then the signature as well as the other claims are verified
 *
 * @async
 * @function verifyToken
 * @param {import('express').Request} req - Express request object
 * @param {import('express').Response} res - Express response object.
 * @param {Boolean} shouldRefreshToken whether the token needs to be refreshed
 *
 * @returns {Promise<Object|any|boolean>}
 *
 * @throws {Error} When JWT verification fails due to unexpected errors.
 */
export const verifyToken = async (req, res, shouldRefreshToken = false) => {
  const transactionID = getTransactionIdFromAsyncStore();

  try {
    logger.debug(`${transactionID} Inside verify token service`);

    const cookieName =
      process.env.NODE_ENV === "prod" ? "__Host-session_id" : "auth_session";

    if (!req.cookies[cookieName]) {
      logger.error(
        `${transactionID} Token not passed as a cookie, returning success: false as validation has failed`,
      );

      return {
        success: false,
        message: Constants.TOKEN_NOT_PASSED,
      };
    }

    const decryptedToken = await decryptData(
      req.cookies[cookieName],
      process.env.AES_KEY,
      transactionID,
    );

    logger.debug(`${transactionID} Cookie decryption successful`);

    const secret = new TextEncoder().encode(process.env.JWT_SECRET);

    const options = {
      issuer: process.env.ISSUER,
    };

    logger.debug(
      `${transactionID} ${shouldRefreshToken ? "Verifying the signature of the token as shouldRefreshToken is true" : "Verifying the token, and validating its claims"}`,
    );

    const { payload } = shouldRefreshToken
      ? await compactVerify(decryptedToken, secret)
      : await jwtVerify(decryptedToken, secret, options);

    logger.debug(`${transactionID} Payload validated successfully`);

    return shouldRefreshToken
      ? {
          success: true,
          payload: JSON.parse(new TextDecoder().decode(payload)),
        }
      : { success: true, payload };
  } catch (error) {
    throw error;
  }
};
