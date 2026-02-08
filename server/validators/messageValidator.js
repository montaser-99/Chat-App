import Joi from "joi";

// ------------------- Message Validators -------------------
const createMessageSchema = Joi.object({
  receiverId: Joi.string().hex().length(24).optional(),
  groupId: Joi.string().hex().length(24).optional(),
  text: Joi.string().max(1000).allow("").optional(),
  voice: Joi.string().uri().allow("").optional(),
  voiceDuration: Joi.number().min(0).optional(),
  image: Joi.string().uri().allow("").optional(),
  seen: Joi.boolean().optional(),
}).custom((value, helpers) => {
  
  if (!value.receiverId && !value.groupId) {
    return helpers.message("Either receiverId or groupId is required");
  }
  return value;
});

// Middleware
export const validateCreateMessage = (req, res, next) => {
  const { error } = createMessageSchema.validate(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });
  next();
};
