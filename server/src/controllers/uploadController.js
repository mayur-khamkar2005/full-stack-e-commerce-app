import { cloudinary, isCloudinaryConfigured } from "../config/cloudinary.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const acceptedUploadMimeTypes = new Set([
  "image/svg+xml",
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
]);

const buildDataUri = (file) =>
  `data:${file.mimetype};base64,${file.buffer.toString("base64")}`;

const uploadToCloudinary = (file) =>
  new Promise((resolve, reject) => {
    cloudinary.uploader.upload(
      buildDataUri(file),
      {
        folder: "mern-commerce/product-assets",
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }

        resolve(result);
      }
    );
  });

export const uploadImageAsset = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, "Image file is required.");
  }

  if (!acceptedUploadMimeTypes.has(req.file.mimetype)) {
    throw new ApiError(
      400,
      "Only SVG, PNG, JPG, JPEG, and WEBP images are allowed."
    );
  }

  const uploaded = isCloudinaryConfigured
    ? await uploadToCloudinary(req.file)
    : { secure_url: buildDataUri(req.file) };

  res.status(201).json({
    success: true,
    message: "Image uploaded successfully.",
    data: {
      url: uploaded.secure_url,
      storage: isCloudinaryConfigured ? "cloudinary" : "inline",
      mimeType: req.file.mimetype,
      originalName: req.file.originalname,
    },
  });
});

export const uploadSvgAsset = uploadImageAsset;
