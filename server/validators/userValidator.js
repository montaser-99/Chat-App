import Joi from "joi";

// ------------------- User Validators -------------------

// Signup Validation
const signupSchema = Joi.object({
  fullName: Joi.string().min(3).max(50).required(),
  email: Joi.string().email().required(),
  password: Joi.string()
    .min(8)
    .pattern(new RegExp("^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,}$"))
    .required()
    .messages({
      "string.pattern.base":
        "Password should include uppercase, lowercase, number, and special character",
    }),
  avatar: Joi.string().uri().allow("").optional(),
  bio: Joi.string().max(200).optional(),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

const updateUserSchema = Joi.object({
  fullName: Joi.string().min(3).max(50).optional(),
  avatar: Joi.string().uri().allow("").optional(),
  bio: Joi.string().max(200).optional(),
});

// Middleware
export const validateSignup = (req, res, next) => {
  const { error } = signupSchema.validate(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });
  next();
};

export const validateLogin = (req, res, next) => {
  const { error } = loginSchema.validate(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });
  next();
};

export const validateUpdateUser = (req, res, next) => {
  const { error } = updateUserSchema.validate(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });
  next();
};
