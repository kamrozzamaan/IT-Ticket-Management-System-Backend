const passport = require("passport");
const adminRouter = require("express").Router();

const {
  checkAuthorizedUser, 
  ticketController,
  setAdminRouter,
  validateEmployeeIdParameter,
  validateSearchParameter
} = require('./requireFunction');

//Network call : 1 + 1 = 2;
adminRouter.get(
  "/:employeeId/tickets",
  validateEmployeeIdParameter,
  validateSearchParameter,
  passport.authenticate("jwt", { session: false }),
  checkAuthorizedUser,
  setAdminRouter,
  ticketController.getAllTickets
);

adminRouter.get(
  "/:employeeId/ticket-status-summary",
  validateEmployeeIdParameter,
  passport.authenticate("jwt", { session: false }),
  checkAuthorizedUser,
  setAdminRouter,
  ticketController.getTicketStatusSummary
);

module.exports = adminRouter;
