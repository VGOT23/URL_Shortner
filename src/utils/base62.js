const BASE62_CHARS = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
const BASE = BASE62_CHARS.length;

const encodeBase62 = (num) => {
  if (!Number.isInteger(num) || num < 0) {
    throw new Error("Base62 encoder expects a non-negative integer.");
  }

  if (num === 0) {
    return BASE62_CHARS[0];
  }

  let value = num;
  let result = "";

  while (value > 0) {
    result = BASE62_CHARS[value % BASE] + result;
    value = Math.floor(value / BASE);
  }

  return result;
};

module.exports = {
  encodeBase62,
};
