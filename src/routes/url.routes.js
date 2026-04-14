const express = require("express");
const urlController = require("../controllers/url.controller");
const validateRequest = require("../middleware/validateRequest");
const {
  createShortUrlValidator,
  shortCodeParamValidator,
} = require("../validators/url.validator");

const router = express.Router();

router.post(
  "/shorten",
  createShortUrlValidator,
  validateRequest,
  urlController.createShortUrl
);

router.get(
  "/stats/:shortCode",
  shortCodeParamValidator,
  validateRequest,
  urlController.getShortUrlStats
);

module.exports = router;
