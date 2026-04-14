const Counter = require("../models/counter.model");
const Url = require("../models/url.model");
const { encodeBase62 } = require("../utils/base62");

const counterName = "url-shortener";

const getNextSequence = async () => {
  const counter = await Counter.findByIdAndUpdate(
    counterName,
    { $inc: { seq: 1 } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );

  return counter.seq;
};

const isExpired = (urlDoc) => Boolean(urlDoc.expiresAt && urlDoc.expiresAt <= new Date());

const getExpiryDate = (expiresAt) => {
  if (expiresAt) {
    return new Date(expiresAt);
  }

  const expiryDays = Number(process.env.DEFAULT_EXPIRY_DAYS || 7);
  const date = new Date();
  date.setDate(date.getDate() + expiryDays);
  return date;
};

const createOrReuseShortUrl = async ({ originalUrl, expiresAt }) => {
  const existing = await Url.findOne({ originalUrl }).exec();

  if (existing && !isExpired(existing)) {
    return { url: existing, reused: true };
  }

  if (existing && isExpired(existing)) {
    await Url.deleteOne({ _id: existing._id });
  }

  let createdUrl = null;
  let attempts = 0;

  while (!createdUrl && attempts < 5) {
    attempts += 1;
    const seq = await getNextSequence();
    const shortCode = encodeBase62(seq);

    try {
      createdUrl = await Url.create({
        originalUrl,
        shortCode,
        expiresAt: getExpiryDate(expiresAt),
      });
    } catch (error) {
      if (error.code !== 11000) {
        throw error;
      }
    }
  }

  if (!createdUrl) {
    throw new Error("Could not generate a unique short URL.");
  }

  return { url: createdUrl, reused: false };
};

const getRedirectTarget = async (shortCode) => {
  const now = new Date();

  const activeUrl = await Url.findOneAndUpdate(
    {
      shortCode,
      $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }],
    },
    { $inc: { clickCount: 1 } },
    { new: true }
  ).exec();

  if (activeUrl) {
    return { url: activeUrl, state: "active" };
  }

  const anyUrl = await Url.findOne({ shortCode }).exec();

  if (!anyUrl) {
    return { url: null, state: "not_found" };
  }

  return { url: anyUrl, state: "expired" };
};

const getUrlStats = async (shortCode) => {
  const url = await Url.findOne({ shortCode }).exec();
  if (!url) {
    return null;
  }

  return {
    shortCode: url.shortCode,
    originalUrl: url.originalUrl,
    clickCount: url.clickCount,
    createdAt: url.createdAt,
    expiresAt: url.expiresAt,
    isExpired: isExpired(url),
  };
};

module.exports = {
  createOrReuseShortUrl,
  getRedirectTarget,
  getUrlStats,
};
