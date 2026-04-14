const { body, param } = require("express-validator");

const isValidHttpUrl = (value) => {
  let parsed;
  try {
    parsed = new URL(value);
  } catch (error) {
    return false;
  }
  return parsed.protocol === "http:" || parsed.protocol === "https:";
};

const createShortUrlValidator = [
  body("originalUrl")
    .notEmpty()
    .withMessage("originalUrl is required.")
    .bail()
    .custom(isValidHttpUrl)
    .withMessage("originalUrl must be a valid http or https URL."),
  body("expiresAt")
    .optional()
    .isISO8601()
    .withMessage("expiresAt must be a valid ISO8601 date.")
    .bail()
    .custom((value) => new Date(value) > new Date())
    .withMessage("expiresAt must be a future date."),
];

const shortCodeParamValidator = [
  param("shortCode")
    .trim()
    .notEmpty()
    .withMessage("shortCode is required.")
    .isLength({ min: 1, max: 20 })
    .withMessage("shortCode length is invalid.")
    .matches(/^[0-9a-zA-Z]+$/)
    .withMessage("shortCode must be base62 compatible."),
];

module.exports = {
  createShortUrlValidator,
  shortCodeParamValidator,
};
