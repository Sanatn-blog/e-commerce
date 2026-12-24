import sharp from "sharp";

export const MAX_IMAGE_BYTES = 500 * 1000;

const WIDTHS = [2000, 1600, 1200, 800];
const QUALITIES = [82, 70, 55];
const WEB_FORMATS = ["jpeg", "png", "webp", "gif", "avif"];

// Thrown when the upload itself is the problem, so routes can answer 400
export class InvalidImageError extends Error {}

function toBuffer(file: Buffer | string) {
  if (typeof file !== "string") return file;

  const match = /^data:image\/[\w.+-]+;base64,(.+)$/.exec(file);
  if (!match) throw new InvalidImageError("Please upload an image file");
  return Buffer.from(match[1], "base64");
}

// Returns the image unchanged when it is already small enough, otherwise the
// best-looking WebP version that fits under MAX_IMAGE_BYTES
export async function compressImage(file: Buffer | string) {
  const input = toBuffer(file);

  let format: string | undefined;
  try {
    ({ format } = await sharp(input).metadata());
  } catch {
    throw new InvalidImageError(
      "This image format is not supported. Use JPG, PNG or WebP"
    );
  }

  if (
    input.length < MAX_IMAGE_BYTES &&
    format &&
    WEB_FORMATS.includes(format)
  ) {
    return { data: input, mimeType: `image/${format}` };
  }

  for (const width of WIDTHS) {
    for (const quality of QUALITIES) {
      const data = await sharp(input, { animated: true })
        .rotate()
        .resize({ width, withoutEnlargement: true })
        .webp({ quality })
        .toBuffer();
      if (data.length < MAX_IMAGE_BYTES) {
        return { data, mimeType: "image/webp" };
      }
    }
  }

  throw new InvalidImageError(
    "This image could not be reduced below 500 KB. Please use a smaller one"
  );
}
