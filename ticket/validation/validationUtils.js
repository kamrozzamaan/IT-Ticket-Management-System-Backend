const validationSchema = require("../joiValidationSchemas");
const databaseValidation = require("./databaseValidation");

const ticketPostFieldSchema = validationSchema.schemaForTicketEmployee;
const ticketUpadateSchemaAdmin = validationSchema.schemaForTicketAdmin;
const requestParameterSchemaEmployeeId = validationSchema.schemaForEmployeeId;
const requestParameterSchemaTicketId = validationSchema.schemaForTicketId;
const requestParameterSchemaPageNumber = validationSchema.schemaForPageNumber;
const schemaForSearchValue = validationSchema.schemaForSearchValue;
const authSchema = validationSchema.authSchema;

const validateUpdateFields = async (req, res, next) => {
  if (!req.admin) {
    validatePostFields(req, res, next);
  } 
  else {
    const { error } = ticketUpadateSchemaAdmin.validate(req.body);

    if (error) {
        return res.status(400).json({ errors: error.details });
    }

    next();
  }
};

const validateAuthFields = (fields) => async (req, res, next) => {
  const { error } = authSchema.validate(req.body, { context: { fields } });

  if (error) {
    return res.status(400).json({ errors: error.details });
  }

  next();
};

const checkAuthorizedUser = async (req, res, next) => {
  const user = req.user;
  const employeeId = req.params.employeeId;

  req.admin = user.adminRole;
  req.skipImageUpload = user.adminRole;

  if (user.employeeId !== parseInt(employeeId)) {
    res.status(403).json({ message: "Unauthorized" });
    return;
  }

  next();
};

const validateEmployeeIdParameter = async (req, res, next) => {
  const params = req.params.employeeId;
  const { error } = requestParameterSchemaEmployeeId.validate({employeeId : params});

  if (error) {
    return res.status(404).json({ error: error.message });
  }

  next();
};

const validateTicketIdParameter = async (req, res, next) => {
  const params = req.params.ticketId;
  const { error } = requestParameterSchemaTicketId.validate({ticketId : params});

  if (error) {
    return res.status(404).json({ error: error.message });
  }

  next();
};

const validatePageNumberParameter = async (req, res, next) => {
  const params = req.query.page
  const { error } = requestParameterSchemaPageNumber.validate({page : params});

  if (error) {
    return res.status(404).json({ error: error.message });
  }

  next();
};

const validatePostFields = (req, res, next) => {
  const data = { ...req.body, image: req.file };

  const { error } = ticketPostFieldSchema.validate(data);

  if (error) {
    return res.status(400).json({ errors: error.details });
  }

  next();
};

const setAdminRouter = async (req, res, next) =>{
  if(req.admin){
    req.adminRouter = true;

    next();
  }
  else{
    return res.status(404).json({ error: "Unauthorized" });
  }
}

const checkEmailExist = async (req, res, next) =>{
  const email = req.body.email;

  const emailExist = await databaseValidation.checkEmailExist(email);

  req.emailExist = emailExist;

  next();
}

const validateSearchParameter = async (req, res, next) => {
  const params = req.query.search;
    
  const { error } = schemaForSearchValue.validate({title : params});

  if (error) {
    return res.status(404).json({ error: error.message });
  }

  next();
};

const validateRegistrationFields = validateAuthFields(['name', 'email', 'password', 'isAdmin']);
const validateLoginFields = validateAuthFields(['email', 'password']);

module.exports = {
  validatePostFields,
  validateUpdateFields,
  validateRegistrationFields,
  validateLoginFields,
  checkAuthorizedUser,
  setAdminRouter,
  checkEmailExist,
  validateEmployeeIdParameter,
  validateTicketIdParameter,
  validatePageNumberParameter,
  validateAuthFields,
  validateSearchParameter
};
