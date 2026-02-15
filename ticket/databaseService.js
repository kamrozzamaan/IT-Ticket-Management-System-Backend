const bcrypt = require("bcryptjs");
const { Op, Sequelize } = require('sequelize');

const Employee = require("../dbModel/employeeSequelizeModel");
const Ticket = require("../dbModel/ticketSequelizeModel");

const getTickets = async (argument, isAdminRoute) => {
  const { employeeId } = argument;
  const page = argument.page;
  const limit = argument.limit;
  const search = argument.search;
  const offset = (page - 1) * limit;

  let options = {
    where: {
      isExist: true
    },
    offset,
    limit
  };

  if (search) {
    options.where.ticketTitle = {
      [Op.like]: `%${search}%`
    };
  }

  if (!isAdminRoute) {
    options.where.employeeId = employeeId;
  }

  const { count, rows } = await Ticket.findAndCountAll(options);

  return { tickets: rows, total: count };
};


const getSingleTicket = async (argument) => {
  const { employeeId, ticketId, adminCheck } = argument;

  let options = {
    where: { isExist: true },
  };

  if (adminCheck) {
    options.where.ticketId= ticketId;
  } else {
    options.where.employeeId = employeeId;
    options.where.ticketId= ticketId;
  }

  const ticket = await Ticket.findOne(options);

  if (!ticket) {
    return null;
  }

  return ticket;
};

const updateTicketImage = async (ticketId, newFilePath) => 
{
  await Ticket.update(
    { imageName: newFilePath },
    { where: { ticketId: ticketId } }
  );
};

const addTicket = async (data) => {
  const ticket = await Ticket.create({
    ticketTitle: data.title,
    ticketDescription: data.description,
    status: "Open",
    priority: data.priority,
    employeeId: data.employeeId,
    isExist: true,
  });
    
  return ticket;
};

const deleteTicketForEmployee = async (ticketId) => {
  const [updatedCount] = await Ticket.update(
    { isExist: false },
    {
      returning: true,
      where: {
        ticketId: ticketId,
        isExist: true,
        status: {
          [Op.or]: ['Open', 'Closed']
        }
      }
    }
  );
  
  return updatedCount;
};

const deleteTicketForAdmin = async (ticketId) => {
  const [updatedCount] = await Ticket.update(
    { isExist: false },
    { where: { ticketId: ticketId, isExist: true } }
  );
  
  return updatedCount;
};

const upadateTicketForAdmin = async (argument) => {
  const [rowsUpdated, [updatedTicket]] = await Ticket.update(
    {
      status: argument.status,
      priority: argument.priority,
    },
    {
      where: { ticketId: argument.ticketId },
      returning: true, 
    }
  );

  return updatedTicket;
};

const upadateTicketForEmployee = async (argument) => {
  const [rowsUpdated, [updatedTicket]] = await Ticket.update(
    {
      ticketTitle: argument.title,
      ticketDescription: argument.description,
      priority: argument.priority,
    },
    {
      where: { ticketId: argument.ticketId },
      returning: true, 
    }
  );

  return updatedTicket;
};

const addEmployee = async (argument) => {
  const saltRounds = 10; 
  const hashedPassword = await bcrypt.hash(argument.password, saltRounds);

  const employee = await Employee.create({
    email: argument.email,
    name: argument.name,
    password: hashedPassword, 
    adminRole: argument.isAdmin,
  });

  const result = {
    id: employee.id,
    email: employee.email,
    name: employee.name,
    adminRole: employee.adminRole,
  };

  return result;
};

const loginCredentials = async (argument) => {
  const employee = await Employee.findOne({
    where: { email: argument.email }
  });
   
  const isAdmin = employee.adminRole;
  const passwordMatches = await bcrypt.compare(argument.password, employee.password);

  if (passwordMatches) {
    return {employeeId : employee.employeeId , isAdmin : isAdmin};
  }
  else {
    return {employeeId : -1 , isAdmin : isAdmin};
  }
};

// - function getTicketStatusSummary, parameters: employeeId, isAdmin
// - return count of { total, open, closed, inProgress }
// - where isExist = true
// - if isAdmin is false, fetch only tickets for the given employeeId
// - ticket statuses in DB: 'Open', 'Closed', 'In Progress'
//
// edge cases:
// - soft deletion check (isExist = true)
// - admin vs employee check
//
// some approaches:
// - run multiple count queries per status
// - fetch all tickets first conditionally fetch one by one
// - Choose the best approach for efficiency and simplicity
// Copilot should implement this function below
const getTicketStatusSummary = async (employeeId, isAdmin) => {
  let whereClause = { isExist: true };

  if (!isAdmin) {
    whereClause.employeeId = employeeId;
  }

  // Initially provide Wrong implementation by Claude Haiku 4.5 
  // const counts = await Ticket.findAll({
  //   attributes: [
  //     [Sequelize.fn('COUNT', Sequelize.col('ticketId')), 'total'],
  //     [Sequelize.fn('COUNT', Sequelize.where(Sequelize.col('status'), 'Open')), 'open'],
  //     [Sequelize.fn('COUNT', Sequelize.where(Sequelize.col('status'), 'Closed')), 'closed'],
  //     [Sequelize.fn('COUNT', Sequelize.where(Sequelize.col('status'), 'In Progress')), 'inProgress']
  //   ],
  //   where: whereClause
  // });

  // Fix this using GPT-5 mini as Claude Haiku 4.5 continued to provide wrong implementation
  const counts = await Ticket.findOne({
    attributes: [
      [Sequelize.fn('COUNT', Sequelize.col('ticketId')), 'total'],
      [Sequelize.fn('SUM', Sequelize.literal("CASE WHEN status = 'Open' THEN 1 ELSE 0 END")), 'open'],
      [Sequelize.fn('SUM', Sequelize.literal("CASE WHEN status = 'Closed' THEN 1 ELSE 0 END")), 'closed'],
      [Sequelize.fn('SUM', Sequelize.literal("CASE WHEN status = 'In Progress' THEN 1 ELSE 0 END")), 'inProgress']
    ],
    where: whereClause,
    raw: true
  });

  const result = {
    total: parseInt(counts && counts.total) || 0,
    open: parseInt(counts && counts.open) || 0,
    closed: parseInt(counts && counts.closed) || 0,
    inProgress: parseInt(counts && counts.inProgress) || 0
  };

  return result;
};

module.exports = {
  getTickets,
  addTicket,
  upadateTicketForAdmin,
  upadateTicketForEmployee,
  addEmployee,
  loginCredentials,
  updateTicketImage,
  getSingleTicket,
  deleteTicketForEmployee,
  deleteTicketForAdmin,
  getTicketStatusSummary,
};
