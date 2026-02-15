const employeeRouter = require("express").Router();
const passport = require("passport");
const multer = require("multer");
const imageUpload = multer();

const {
  checkAuthorizedUser,
  ticketController,
  ticketPostValidation,
  ticketUpdateValidation,
  handleTicketUpdate,
  validateTicketIdParameter,
  validateEmployeeIdParameter,
  validatePageNumberParameter,
  validateSearchParameter,
} = require('./requireFunction');

//Network call : 1 + 1 = 2;
employeeRouter.get(
  "/:employeeId/tickets",
  validateEmployeeIdParameter,
  validatePageNumberParameter,
  validateSearchParameter,
  passport.authenticate("jwt", { session: false }),
  checkAuthorizedUser,
  ticketController.getAllTickets
);

//Network call : 1 + 1 = 2;
employeeRouter.get(
  "/:employeeId/tickets/:ticketId",
  validateEmployeeIdParameter,
  validateTicketIdParameter,
  validatePageNumberParameter,
  passport.authenticate("jwt", { session: false }),
  checkAuthorizedUser,
  ticketController.getSingleTicket
);

//Network call : 1  + 2 = 3;
employeeRouter.post(
  "/:employeeId/tickets",
  validateEmployeeIdParameter,
  passport.authenticate("jwt", { session: false }),
  checkAuthorizedUser,
  imageUpload.single("image"),
  ticketPostValidation,
  ticketController.addTicket
);

//Network call : 1 + 1 = 2;
employeeRouter.delete(
  "/:employeeId/tickets/:ticketId",
  validateEmployeeIdParameter,
  validateTicketIdParameter,
  passport.authenticate("jwt", { session: false }),
  checkAuthorizedUser,
  ticketController.deleteTicket
);

//Network call : 1 + 1 = 2;
employeeRouter.put(
  "/:employeeId/tickets/:ticketId",
  validateEmployeeIdParameter,
  validateTicketIdParameter,
  passport.authenticate("jwt", { session: false }),
  checkAuthorizedUser,
  handleTicketUpdate,
  ticketUpdateValidation,
  ticketController.updateTicket
);

employeeRouter.get(
  "/:employeeId/ticket-status-summary",
  validateEmployeeIdParameter,
  passport.authenticate("jwt", { session: false }),
  checkAuthorizedUser,
  ticketController.getTicketStatusSummary
);

module.exports = employeeRouter;



