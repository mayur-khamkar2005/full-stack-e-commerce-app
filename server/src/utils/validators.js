import { body } from "express-validator";

const arrayOfStrings = (field) =>
  body(field)
    .optional()
    .isArray()
    .withMessage(`${field} must be an array.`);

export const registerValidation = [
  body("name").trim().notEmpty().withMessage("Name is required."),
  body("email").isEmail().withMessage("A valid email is required."),
  body("password")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters long."),
];

export const loginValidation = [
  body("email").isEmail().withMessage("A valid email is required."),
  body("password").notEmpty().withMessage("Password is required."),
];

export const productValidation = [
  body("name").trim().notEmpty().withMessage("Product name is required."),
  body("description")
    .trim()
    .isLength({ min: 20 })
    .withMessage("Description must be at least 20 characters."),
  body("shortDescription")
    .optional()
    .trim()
    .isLength({ min: 10, max: 180 })
    .withMessage("Short description must be between 10 and 180 characters."),
  body("price").isFloat({ gt: 0 }).withMessage("Price must be greater than 0."),
  body("compareAtPrice")
    .optional({ values: "falsy" })
    .isFloat({ gt: 0 })
    .withMessage("Compare price must be greater than 0."),
  body("category").trim().notEmpty().withMessage("Category is required."),
  body("brand").trim().notEmpty().withMessage("Brand is required."),
  body("stock").isInt({ min: 0 }).withMessage("Stock must be 0 or greater."),
  arrayOfStrings("tags"),
  arrayOfStrings("features"),
  body("images")
    .optional()
    .isArray()
    .withMessage("Images must be an array of URLs."),
  body("images.*")
    .optional()
    .isString()
    .withMessage("Each image must be a string URL."),
  body("variants")
    .optional()
    .isArray()
    .withMessage("Variants must be an array."),
  body("variants.*.size")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Variant size is required."),
  body("variants.*.color")
    .optional()
    .trim()
    .isLength({ max: 40 })
    .withMessage("Variant color must be 40 characters or fewer."),
  body("variants.*.stock")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Variant stock must be 0 or greater."),
  body("specifications")
    .optional()
    .isArray()
    .withMessage("Specifications must be an array."),
];

export const reviewValidation = [
  body("rating").isInt({ min: 1, max: 5 }).withMessage("Rating must be between 1 and 5."),
  body("title")
    .optional()
    .trim()
    .isLength({ min: 3, max: 80 })
    .withMessage("Review title must be between 3 and 80 characters."),
  body("comment")
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage("Review comment must be between 10 and 1000 characters."),
];

export const addCartItemValidation = [
  body("productId").trim().notEmpty().withMessage("productId is required."),
  body("variantId").optional().trim().notEmpty().withMessage("variantId must not be empty."),
  body("quantity").isInt({ min: 1, max: 20 }).withMessage("Quantity must be between 1 and 20."),
];

export const updateCartItemValidation = [
  body("quantity").isInt({ min: 0, max: 20 }).withMessage("Quantity must be between 0 and 20."),
];

export const createOrderValidation = [
  body("shippingAddress.fullName")
    .trim()
    .notEmpty()
    .withMessage("Recipient name is required."),
  body("shippingAddress.line1")
    .trim()
    .notEmpty()
    .withMessage("Address line 1 is required."),
  body("shippingAddress.city")
    .trim()
    .notEmpty()
    .withMessage("City is required."),
  body("shippingAddress.state")
    .trim()
    .notEmpty()
    .withMessage("State is required."),
  body("shippingAddress.postalCode")
    .trim()
    .notEmpty()
    .withMessage("Postal code is required."),
  body("shippingAddress.country")
    .trim()
    .notEmpty()
    .withMessage("Country is required."),
  body("shippingAddress.phone")
    .trim()
    .notEmpty()
    .withMessage("Phone number is required."),
  body("paymentMethod")
    .isIn(["card", "cod", "upi"])
    .withMessage("Payment method must be card, cod, or upi."),
];

export const updateOrderStatusValidation = [
  body("orderStatus")
    .isIn(["processing", "confirmed", "packed", "shipped", "delivered", "cancelled"])
    .withMessage("Invalid order status."),
  body("paymentStatus")
    .optional()
    .isIn(["pending", "paid", "failed", "refunded"])
    .withMessage("Invalid payment status."),
];
