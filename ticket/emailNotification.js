const SENDER_EMAIL = "admin@gmail.com"

function createTicketMessage(employeeEmail, ticketTitle, priority) {
  const msg = {
    to: employeeEmail,
    from: SENDER_EMAIL,
    subject: "Ticket created successfully",
    text: `Your Ticket ${ticketTitle} is submitted with priority ${priority}.`,
    html: `<p>Your Ticket ${ticketTitle} is submitted with priority ${priority}.</p>`,
  };
  
  return msg;
}

function deleteTicketMessage(employeeEmail, ticketTitle) {
  const msg = {
    to: employeeEmail,
    from: SENDER_EMAIL,
    subject: "Ticket Deleted sucessfully",
    text: `Your Ticket ${ticketTitle} has been deleted.`,
    html: `<p>Your Ticket ${ticketTitle} has been deleted.</p>`,
  };

  return msg;
}

function updateTicketMessage(employeeEmail, ticketTitle, priority, status) {
  const msg = {
    to: employeeEmail,
    from: SENDER_EMAIL,
    subject: "Ticket Updated sucessfully",
    text: `Your Ticket ${ticketTitle}'s priority has been changed to ${priority}. Your Ticket ${ticketTitle} is ${status}.`,
    html: `<p>Your Ticket ${ticketTitle}'s priority has been changed to ${priority}. Your Ticket ${ticketTitle} is ${status}.</p>`,
  };

  return msg;
}

module.exports = {
  createTicketMessage,
  deleteTicketMessage,
  updateTicketMessage,
};
