const express = require("express");
const urlController = require("../controllers/url.controller");
const validateRequest = require("../middleware/validateRequest");
const { shortCodeParamValidator } = require("../validators/url.validator");

const router = express.Router();

router.get(
  "/:shortCode",
  shortCodeParamValidator,
  validateRequest,
  urlController.redirectToOriginalUrl
);

module.exports = router;
