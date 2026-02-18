// services/stegDetect.js
const Jimp = require("jimp");

async function detectSteganography(imagePath) {
  const image = await Jimp.read(imagePath);
  const { width, height } = image.bitmap;

  let lsbBits = [];

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const pixel = Jimp.intToRGBA(image.getPixelColor(x, y));
      lsbBits.push(pixel.r & 1);
      lsbBits.push(pixel.g & 1);
      lsbBits.push(pixel.b & 1);
    }
  }

  const ones = lsbBits.filter(b => b === 1).length;
  const zeros = lsbBits.length - ones;
  const lsbRatio = (ones / lsbBits.length) * 100;

  // Simple chi-square-like heuristic
  const diff = Math.abs(ones - zeros) / lsbBits.length * 100;

  let verdict = "Clean";
  if ( lsbRatio < 10) verdict = "⚠️ Warning: Steganographic";
  if (diff < 2 && lsbRatio > 45 && lsbRatio < 55) verdict = "Suspicious";
  if (diff < 1.5 && lsbRatio > 47 && lsbRatio < 53) verdict = "Likely Steganographic";

  return { lsbRatio: lsbRatio.toFixed(2), verdict };
}

module.exports = { detectSteganography };


