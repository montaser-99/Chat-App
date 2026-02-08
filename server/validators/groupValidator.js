import Joi from "joi";

// ------------------- Group Validators -------------------
const createGroupSchema = Joi.object({
  name: Joi.string().min(3).max(50).required(),
  photo: Joi.string().uri().allow("").optional(),
  members: Joi.array().items(Joi.string().hex().length(24)).optional(),
  admin: Joi.string().hex().length(24).required(),
});

const updateGroupSchema = Joi.object({
  name: Joi.string().min(3).max(50).optional(),
  photo: Joi.string().uri().allow("").optional(),
  members: Joi.array().items(Joi.string().hex().length(24)).optional(),
});

// Middleware
export const validateCreateGroup = (req, res, next) => {
  const { error } = createGroupSchema.validate(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });
  next();
};

export const validateUpdateGroup = (req, res, next) => {
  const { error } = updateGroupSchema.validate(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });
  next();
};
