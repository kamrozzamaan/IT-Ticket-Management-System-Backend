const Joi = require('joi');

const schemaForTicketEmployee = Joi.object({
    title: Joi.string().regex(/^[A-Za-z0-9\s]+$/).min(5).max(30).required(),
    description: Joi.string().min(10).required(),
    priority: Joi.string().valid('HIGH', 'LOW', 'MEDIUM').required(),
    image: Joi.object().keys({
        fieldname: Joi.string().required(),
        originalname: Joi.string().required(),
        encoding: Joi.string().required(),
        mimetype: Joi.string().valid('image/png', 'image/jpeg', 'image/gif').required(),
        buffer: Joi.binary().required(),
        size: Joi.number().required()
    }).optional()
});

const schemaForTicketAdmin = Joi.object({
    status : Joi.string().valid('Open', 'In Progress', 'Closed').required(),
    priority: Joi.string().valid('HIGH', 'LOW', 'MEDIUM').required(),
});

const authSchema = Joi.object({
    name: Joi.string().pattern(new RegExp(/^[A-Za-z\s]+$/)).optional(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    isAdmin: Joi.boolean().optional()
  }).options({ allowUnknown: false, abortEarly: false });

const schemaForRequestParameterId = Joi.object({
    employeeId : Joi.number().min(1),
    ticketId : Joi.number().min(1),
    page : Joi.number().min(1),
});

const schemaForEmployeeId = Joi.object({
    employeeId : Joi.number().min(1),
});

const schemaForTicketId = Joi.object({
    ticketId : Joi.number().min(1),
});

const schemaForPageNumber = Joi.object({
    page : Joi.number().min(1),
});

const schemaForLimitNumber = Joi.object({
    limit : Joi.number().min(1),
});

const schemaForSearchValue = Joi.object({
    title: Joi.string().regex(/^[A-Za-z0-9\s]+$/).max(16).allow(''),
});

module.exports = {
    schemaForTicketEmployee,
    schemaForTicketAdmin,
    schemaForRequestParameterId,
    schemaForEmployeeId,
    schemaForTicketId,
    schemaForPageNumber,
    authSchema,
    schemaForLimitNumber,
    schemaForSearchValue,
};
  