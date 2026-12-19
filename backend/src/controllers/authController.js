import bcrypt from "bcrypt";
import { compactVerify } from "jose";
import { JOSEError } from "jose/errors";
import { asyncHandler } from "../middlewares/asyncHandler.js";
import User from "../models/User.js";
import { createSuccessResponse } from "../models/responseMapper.js";
import ErrorResponse from "../utils/errorResponse.js";
import { authRequestMapper } from "../models/authRequestMapper.js";
import { objectIdRequestMapper } from "../models/objectIdRequestMapper.js";
import Task from "../models/Task.js";
import Board from "../models/Board.js";
import {
  checkIfUserExists,
  decryptData,
  generateTokenAndSetCookie,
} from "../utils/helperMethods.js";
import { getTransactionIdFromAsyncStore } from "../middlewares/startTransaction.js";
import Constants from "../utils/Constants.js";

/**
 * Controller to sign up a user
 *
 * This function handles the sign-up process of the user. If the user already exists, it throws an error, else creates a new user and returns the ObjectID
 *
 * @function signup
 * @async
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {Promise<object>} Sends a JSON response with the user ID in the response
 *
 * @throws {Error} If signing up the user fails, the error is propagated to the error handler
 */
export const signup = asyncHandler(async (req, res) => {
  const transactionID = getTransactionIdFromAsyncStore();

  try {
    logger.debug(`${transactionID} Inside signup controller`);

    logger.debug(`${transactionID} Validating the request body`);

    const result = await authRequestMapper(req);

    logger.debug(`${transactionID} Request body validated successfully`);

    const existingUser = await User.findOne({ email: result.email });

    if (existingUser) {
      logger.error(
        `${transactionID} User already exists with ID ${existingUser._id}, so throwing error`,
      );

      throw new ErrorResponse(Constants.USER_ALREADY_EXISTS, 423);
    }

    const hashedPassword = await bcrypt.hash(result.password, 12);

    const board = await Board.create({
      name: "My Task Board",
      description: "Tasks to keep organised",
    });

    const newUser = await User.create({
      email: result.email,
      password: hashedPassword,
      boards: [board._id],
      lastVisitedBoard: [board._id],
    });

    logger.debug(
      `${transactionID} Successfully created new user with email: ${result.email}`,
    );

    return res.send(
      createSuccessResponse(req, res, {
        message: `User successfully created with ObjectID ${newUser._id} and boardID ${board._id}`,
      }),
    );
  } catch (e) {
    throw e;
  }
});

/**
 * Controller to log in a user
 *
 * This function manages user authentication by validating email and password, issuing a JWT, and setting a cookie.
 *
 * @function login
 * @async
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {Promise<object>} Sends a JSON response with the user's details, like the boards created.
 *
 * @throws {Error} If signing up the user fails, the error is propagated to the error handler
 */
export const login = asyncHandler(async (req, res) => {
  const transactionID = getTransactionIdFromAsyncStore();

  try {
    logger.debug(`${transactionID} Inside login controller`);

    logger.debug(`${transactionID} Validating the request body`);

    const result = await authRequestMapper(req);

    const existingUser = await User.findOne({ email: result.email }).populate({
      path: "boards",
      populate: { path: "tasks" },
    });

    logger.debug(`${transactionID} Request body validated successfully`);

    if (!existingUser) {
      logger.error(`${transactionID} User does not exist, so throwing error`);

      throw new ErrorResponse(Constants.EMAIL_OR_PASSWORD_IS_INVALID, 425);
    }

    const doesPasswordMatch = await bcrypt.compare(
      result.password,
      existingUser.password,
    );

    if (!doesPasswordMatch) {
      logger.error(
        `${transactionID} Email or password doesn't match, so throwing error`,
      );

      throw new ErrorResponse(Constants.EMAIL_OR_PASSWORD_IS_INVALID, 425);
    }

    await generateTokenAndSetCookie(res, existingUser._id.toString());

    logger.debug(
      `${transactionID} User with id ${existingUser._id} logged in successfully`,
    );

    return res.send(
      createSuccessResponse(req, res, {
        message: `User with id ${existingUser._id} logged in successfully`,
        boards: existingUser.boards,
        lastVisitedBoard: existingUser.lastVisitedBoard,
        isAccountVerified: existingUser.isAccountVerified,
      }),
    );
  } catch (error) {
    throw error;
  }
});

/**
 * Controller to retrieve user details
 *
 * This function fetches user details, like the task boards created by the user and the tasks associated with them and returns them
 *
 * @function getUserDetails
 * @async
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {Promise<object>} Sends a JSON response with the user's board details on success
 *
 * @throws {Error} If signing up the user fails, the error is propagated to the error handler
 */
export const getUserDetails = asyncHandler(async (req, res) => {
  const transactionID = getTransactionIdFromAsyncStore();

  try {
    logger.debug(`${transactionID} Inside getUserDetails controller`);

    const existingUser = await User.findById(res.locals.userId).populate({
      path: "boards",
      populate: { path: "tasks" },
    });

    if (!existingUser) {
      logger.error(`${transactionID} User doesn't exist, so throwing an error`);

      throw new ErrorResponse(Constants.SOMETHING_WENT_WRONG, 424);
    }

    logger.debug(
      `${transactionID} Fetched user details with id ${existingUser._id} successfully`,
    );

    return res.send(
      createSuccessResponse(req, res, {
        message: `User Details with id ${existingUser._id} logged in successfully`,
        boards: existingUser.boards,
        lastVisitedBoard: existingUser.lastVisitedBoard,
        isAccountVerified: existingUser.isAccountVerified,
      }),
    );
  } catch (error) {
    throw error;
  }
});

/**
 * Controller to refresh user token
 *
 * This function verifies the user's token and generates a new one
 *
 * @function refreshToken
 * @async
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {Promise<object>} Sends a JSON response with the user's board details on success
 *
 * @throws {Error} If signing up the user fails, the error is propagated to the error handler
 */
export const refreshToken = asyncHandler(async (req, res) => {
  const transactionID = getTransactionIdFromAsyncStore();

  try {
    logger.debug(`${transactionID} Inside refresh token endpoint`);

    const cookieName =
      process.env.NODE_ENV === "prod" ? "__Host-session_id" : "auth_session";

    if (!req.cookies[cookieName]) {
      logger.error(
        `${transactionID} Token not passed as a cookie, throwing error`,
      );

      throw new ErrorResponse(Constants.AUTHENTICATION_FAILED, 401);
    }

    const { payload } = await compactVerify(
      await decryptData(
        req.cookies[cookieName],
        process.env.AES_KEY,
        transactionID,
      ),
      new TextEncoder().encode(process.env.JWT_SECRET),
      {
        issuer: process.env.ISSUER,
      },
    );

    const tokenPayload = JSON.parse(new TextDecoder().decode(payload));
    logger.debug(
      `${transactionID} Payload verified successfully, generating new token for user with ID ${tokenPayload.id}`,
    );

    const user = await checkIfUserExists(tokenPayload.id);

    await generateTokenAndSetCookie(res, tokenPayload.id);

    logger.debug(
      `${transactionID} User with id ${tokenPayload.id} logged in successfully`,
    );

    return res.send(
      createSuccessResponse(req, res, {
        message: `User with id ${user._id} logged in successfully`,
        boards: user.boards,
        lastVisitedBoard: user.lastVisitedBoard,
        isAccountVerified: user.isAccountVerified,
      }),
    );
  } catch (e) {
    if (e instanceof JOSEError) {
      logger.error(
        `${transactionID} Error occurred while verifying JWT signature :: ${e.message}, ${JSON.stringify(e)}`,
      );

      throw new ErrorResponse(Constants.AUTHENTICATION_FAILED, 401);
    }

    throw e;
  }
});

/**
 * Controller to remove a user
 *
 * This function removes a user from the database, with its associated board and tasks
 *
 * @function removeUser
 * @async
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @returns {Promise<object>} Sends a JSON response with the message indicating which user was removed
 *
 * @throws {Error} If removing the user fails, the error is propagated to the error handler
 */
export const removeUser = asyncHandler(async (req, res) => {
  const transactionID = getTransactionIdFromAsyncStore();

  try {
    logger.debug(`${transactionID} Inside removeUser controller`);

    logger.debug(`${transactionID} Validating the ObjectID passed as params`);

    await objectIdRequestMapper(req.params.userId);

    logger.debug(
      `${transactionID} Request body has been successfully validated`,
    );

    const removeUser = await User.findByIdAndDelete(req.params.userId).populate(
      {
        path: "boards",
        populate: { path: "tasks" },
      },
    );

    if (!removeUser) {
      logger.error(
        `${transactionID} User with ID ${req.params.userId} not found, throwing an error`,
      );

      throw new ErrorResponse(Constants.SOMETHING_WENT_WRONG, 424);
    }

    const boardIds = removeUser.boards.map((board) => board._id);
    const taskIdsArray = removeUser.boards.reduce((acc, board) => {
      const ids = board.tasks.map((task) => task._id);
      acc.push(...ids);

      return acc;
    }, []);

    logger.debug(
      `${transactionID} Removing tasks :: ${taskIdsArray ?? "None present"} associated with the user`,
    );

    const deletedTasks = await Task.deleteMany({
      _id: { $in: taskIdsArray },
    });

    logger.debug(
      `${transactionID} Removing boards :: ${boardIds ?? "None present"} associated with the user`,
    );

    const deletedBoards = await Board.deleteMany({
      _id: { $in: boardIds },
    });

    logger.debug(
      `${transactionID} User with id ${removeUser._id} removed successfully with ${deletedBoards.deletedCount ?? 0} board(s) deleted and ${deletedTasks.deletedCount ?? 0} task(s) deleted`,
    );

    return res.send(
      createSuccessResponse(req, res, {
        message: `User with id ${removeUser._id} removed successfully with ${deletedBoards.deletedCount ?? 0} board(s) deleted and ${deletedTasks.deletedCount ?? 0} task(s) deleted`,
      }),
    );
  } catch (error) {
    throw error;
  }
});

/**
 * Logout controller.
 *
 * Clears the authentication token cookie from the client and returns
 * a success response indicating that the user has been logged out.
 *
 * @function logout
 * @async
 * @param {import('express').Request} req - Express request object.
 *   Contains the transaction ID used for logging.
 * @param {import('express').Response} res - Express response object.
 *   Used to clear cookies and send the response.
 * @returns {Promise<import('express').Response>} A success response with a logout message.
 *
 * @throws {Error} If an unexpected error occurs during logout.
 */
export const logout = asyncHandler(async (req, res) => {
  const transactionID = getTransactionIdFromAsyncStore();

  try {
    logger.debug(`${transactionID} Inside logout controller`);

    const cookieName =
      process.env.NODE_ENV === "prod" ? "__Host-session_id" : "auth_session";

    res.clearCookie(cookieName);

    return res.send(
      createSuccessResponse(req, res, {
        message: `Logged out successfully`,
      }),
    );
  } catch (error) {
    throw error;
  }
});

/**
 * Update the logged-in user's last visited board.
 *
 * @async
 * @function updateUser
 * @param {import('express').Request} req - Express request object.
 * @param {import('express').Response} res - Express response object.
 * @returns {Promise<void>} Sends a success response with a confirmation message.
 *
 * @throws {ErrorResponse} Throws an error if the user is not found or
 * if any unexpected error occurs during the update process.
 *
 * @description
 * This controller updates the `lastVisitedBoard` field for the currently
 * authenticated user using the board ID provided in the request body.
 * The board ID is first mapped and validated as an ObjectId.
 * On success, a standardized success response is returned.
 */
export const updateLastVisitedBoardController = asyncHandler(
  async (req, res) => {
    const transactionID = getTransactionIdFromAsyncStore();

    try {
      logger.debug(`${transactionID} Inside updateUser controller`);

      const boardId = await objectIdRequestMapper(req.body.boardId);

      const board = await Board.findById(boardId);

      if (!board) {
        throw new ErrorResponse(Constants.RESOURCE_DOES_NOT_EXIST, 404);
      }

      const user = await User.findByIdAndUpdate(
        res.locals.userId,
        {
          lastVisitedBoard: boardId,
        },
        { new: true },
      );

      if (!user) {
        throw new ErrorResponse(Constants.SOMETHING_WENT_WRONG, 424);
      }

      return res.send(
        createSuccessResponse(req, res, {
          message: `Last Visited Board updated to ${boardId} successfully`,
        }),
      );
    } catch (error) {
      throw error;
    }
  },
);
