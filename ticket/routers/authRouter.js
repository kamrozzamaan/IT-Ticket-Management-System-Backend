const authRouter = require("express").Router();
const bodyParser = require('body-parser');

const { ticketController, validateRegistrationFields, validateLoginFields, checkEmailExist} = require('./requireFunction');

authRouter.use(bodyParser.urlencoded({ extended: true }));

//Network Call : 1 + 1 = 2;
authRouter.post(
  "/register",
  validateRegistrationFields,
  checkEmailExist,
  ticketController.employeeRegistration
);

//Network Call : 1 + 1 = 2;
authRouter.post(
  "/login", 
  validateLoginFields, 
  checkEmailExist,
  ticketController.employeeLogin
);

module.exports = authRouter;
