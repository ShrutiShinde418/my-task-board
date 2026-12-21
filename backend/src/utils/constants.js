export default Object.freeze({
  UNKNOWN_PARAMETERS:
    "The request includes unsupported or unrecognized parameter(s).",
  INTERNAL_COMMUNICATION_EXCEPTION: "Internal Communication Exception",
  INVALID_JSON: "Request Body contains invalid JSON",
  RESOURCE_DOES_NOT_EXIST: "The requested resource could not be located",
  USER_ALREADY_EXISTS: "User already exists",
  USER_DOES_NOT_EXIST: "User doesn't exist",
  EMAIL_OR_PASSWORD_IS_INVALID: "Either email or password is invalid",
  AUTHENTICATION_FAILED: "Authentication failed",
  TOKEN_EXPIRED: "The authentication token has expired",
  SOMETHING_WENT_WRONG: "Something went wrong",
  TOO_MANY_REQUESTS: "Too many requests, please try again later",
  NOT_AUTHORIZED: "Not authorized to perform this operation",
  DATA_VALIDATION_FAILED: "Data validation failed",
  TOKEN_NOT_PASSED: "Token not passed as cookies",
});
