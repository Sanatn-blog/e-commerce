import { v2 as cloudinary } from "cloudinary";
import { compressImage } from "@/lib/compressImage";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export default cloudinary;

// The only way images should reach Cloudinary: it keeps every stored file
// under MAX_IMAGE_BYTES. Accepts raw bytes or a base64 data URL.
export const uploadImage = async (
  file: Buffer | string,
  folder: string = "ecommerce",
  publicId?: string
) => {
  const image = await compressImage(file);

  try {
    const result = await cloudinary.uploader.upload(
      `data:${image.mimeType};base64,${image.data.toString("base64")}`,
      { folder, resource_type: "image", public_id: publicId }
    );
    return {
      public_id: result.public_id,
      url: result.secure_url,
      bytes: result.bytes,
    };
  } catch (error) {
    console.error("Cloudinary upload error:", error);
    throw new Error("Failed to upload image");
  }
};

export const deleteImage = async (publicId: string) => {
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch {
    throw new Error("Failed to delete image");
  }
};
