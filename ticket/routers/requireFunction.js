module.exports = {
    checkAuthorizedUser: require("../validation/validationUtils").checkAuthorizedUser,
    ticketController: require("../ticketController"),
    setAdminRouter: require("../validation/validationUtils").setAdminRouter,
    ticketPostValidation: require("../validation/validationUtils").validatePostFields,
    ticketUpdateValidation: require("../validation/validationUtils").validateUpdateFields,
    handleTicketUpdate: require("../handleTicketUpdate"),
    validateRegistrationFields: require("../validation/validationUtils").validateRegistrationFields,
    validateLoginFields: require("../validation/validationUtils").validateLoginFields,
    validateTicketId : require("../validation/validationUtils").validateTicketId,
    checkEmailExist : require("../validation/validationUtils").checkEmailExist,
    validateTicketIdParameter : require("../validation/validationUtils").validateTicketIdParameter,
    validateEmployeeIdParameter : require("../validation/validationUtils").validateEmployeeIdParameter,
    validatePageNumberParameter : require("../validation/validationUtils").validatePageNumberParameter,
    validateSearchParameter : require("../validation/validationUtils").validateSearchParameter
};
  