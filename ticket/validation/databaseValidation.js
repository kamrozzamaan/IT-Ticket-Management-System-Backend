const { Op } = require('sequelize');

const Employee = require('../../dbModel/employeeSequelizeModel');
const Ticket = require('../../dbModel/ticketSequelizeModel');

async function checkTicketId(ticketId) {
  let count = 0;
  let whereClause = {
    ticketId: ticketId,
    isExist: true
  };

  count = await Ticket.count({
    where: whereClause
  });

  return count > 0;
}

async function checkAdmin(employeeId) {
  const adminRole = true;

  const count = await Employee.count({
    where: {
      employeeId: employeeId,
      adminRole: adminRole
    }
  });

  return count > 0;
}

async function checkEmailExist(email) {
  const count = await Employee.count({
    where: {
      email: email,
    }
  });
  
  return count > 0;
}

module.exports = {
  checkTicketId,
  checkAdmin,
  checkEmailExist,
};
