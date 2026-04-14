const asyncHandler = require("../middleware/asyncHandler");
const urlService = require("../services/url.service");

const buildShortUrl = (shortCode) => {
  const baseUrl = process.env.BASE_URL || "http://localhost:5000";
  return `${baseUrl.replace(/\/+$/, "")}/${shortCode}`;
};

const createShortUrl = asyncHandler(async (req, res) => {
  const { originalUrl, expiresAt } = req.body;
  const { url, reused } = await urlService.createOrReuseShortUrl({
    originalUrl,
    expiresAt,
  });

  res.status(reused ? 200 : 201).json({
    success: true,
    message: reused ? "Existing short URL reused." : "Short URL created successfully.",
    data: {
      originalUrl: url.originalUrl,
      shortCode: url.shortCode,
      shortUrl: buildShortUrl(url.shortCode),
      clickCount: url.clickCount,
      createdAt: url.createdAt,
      expiresAt: url.expiresAt,
    },
  });
});

const redirectToOriginalUrl = asyncHandler(async (req, res) => {
  const { shortCode } = req.params;
  const result = await urlService.getRedirectTarget(shortCode);

  if (result.state === "not_found") {
    return res.status(404).json({
      success: false,
      message: "Short URL not found.",
    });
  }

  if (result.state === "expired") {
    return res.status(410).json({
      success: false,
      message: "Short URL has expired.",
    });
  }

  return res.redirect(302, result.url.originalUrl);
});

const getShortUrlStats = asyncHandler(async (req, res) => {
  const { shortCode } = req.params;
  const stats = await urlService.getUrlStats(shortCode);

  if (!stats) {
    return res.status(404).json({
      success: false,
      message: "Short URL not found.",
    });
  }

  return res.status(200).json({
    success: true,
    data: stats,
  });
});

module.exports = {
  createShortUrl,
  redirectToOriginalUrl,
  getShortUrlStats,
};
