const path = require("path");
const jwt = require('jsonwebtoken');
const fs = require('fs');
const config = require('config');
const sgMail = require("@sendgrid/mail");

const API_KEY = config.get('API_KEY');

sgMail.setApiKey(API_KEY);

const ticketService = require("./databaseService");

const getAllTickets = async (req, res) => {
  try {
    const employeeId = req.params.employeeId;
    const page = parseInt(req.query.page || 1);
    const limit = parseInt(req.query.limit || 5);
    const search = (req.query.search || '');
    
    let isAdminRoute = false;

    const argument = {employeeId : employeeId, page : page, limit : limit, search : search };
  
    if(req.adminRouter)
      isAdminRoute = true;

    const {tickets, total} = await ticketService.getTickets(argument,isAdminRoute);
    
    res.status(200).json({
        data: tickets,
        count : total
    });
   } catch (error) {
      res.status(500).send("Internal Server Error");
  }
};

const getBaseString = (imageName) => {
  const imagePath = path.join(__dirname, '..', 'asserts', 'images', imageName);

  if (fs.existsSync(imagePath)) {
    const bitmap = fs.readFileSync(imagePath);
    const base64 = Buffer.from(bitmap).toString('base64');
    return base64; 
  }

  return null;
};

const getSingleTicket = async (req, res) => {
  try {
    const employeeId = req.params.employeeId;
    const ticketId = req.params.ticketId
  
    const argument = {employeeId : employeeId,ticketId: ticketId,adminCheck: req.admin};
    const ticket = await ticketService.getSingleTicket(argument)

    if(ticket == null){
      return res.status(404).json({ error: "Not a valid ticket Id" });
    }
    
    const result = {...ticket.dataValues , baseString : null}

    if (ticket && ticket.imageName) {
      const baseString = getBaseString(ticket.imageName);
      result.baseString = baseString;
    }

    res.status(200).json({
      data: result,
    });
  } catch (error) {
      res.status(500).send("Internal Server Error");
  }
};

const updateTicket = async (req, res) => {
  try {
    const ticketId = req.params.ticketId
    let ticketDetails;

    if (req.admin) {
      const argument = {
        ...req.body,
        ticketId: ticketId
      };
      ticketDetails = await ticketService.upadateTicketForAdmin(argument);
    } 
    else {  
      const argument = {
        ...req.body,
        ticketId : ticketId
      };
      
      ticketDetails = await ticketService.upadateTicketForEmployee(argument);
      
      if(req.file){
        const fileName = ticketDetails.imageName;
        const filepath = path.join(__dirname, '..', 'asserts', 'images', fileName);
        fs.writeFileSync(filepath, Buffer.from(req.file.buffer));
      }
      
    }
    if(ticketDetails == undefined){
      res.status(400).send("Can't update this ticket")
    }
    else{
    res.status(200).json({
      message : "Ticket updated successfully",
      data: ticketDetails
    });
    }
  } catch (error) {
      res.status(500).send("Internal Server Error");
  }
};

const addTicket = async (req, res) => {
  try {
    const employeeId = parseInt(req.params.employeeId);    
    const data = {...req.body,employeeId: employeeId};
    const ticketDetails = await ticketService.addTicket(data);
    const ticketId = ticketDetails.ticketId;
    
    if(req.file){
      const filename = await uploadTicketImage(req.file, ticketId);
      await ticketService.updateTicketImage(ticketId, filename);
      ticketDetails.imageName = filename;
    }

    res.status(201).json({
      ticketDetails
    });
  } catch (error) {
    res.status(500).send("Internal Server Error");
  }
};

const uploadTicketImage = async (file, ticketId) => {
  const extension = path.extname(file.originalname);
  const filename = `ticket_image_${ticketId}${extension}`;
  const filepath = path.join(__dirname, '..', 'asserts', 'images', filename);
  
  fs.writeFileSync(filepath, Buffer.from(file.buffer));

  return filename;
};

const deleteTicket = async (req, res) => {
  try {
    const ticketId = req.params.ticketId;
    let result;
    
    if(!req.admin){
      result = await ticketService.deleteTicketForEmployee(ticketId);
    }
    else{
      result = await ticketService.deleteTicketForAdmin(ticketId);
    }

    if(result == 0)
      res.status(404).send("Can't delete this ticket");
      
    else
      res.status(203).send("Ticket deleted successfully");

  } catch (error) {
    res.status(500).send("Internal Server Error");
  }
};

const employeeRegistration =  async (req, res) => {
  try {
    if(req.emailExist){
      res.status(409).send("User already exist");
    }
    else{
    const argument = {
      ...req.body
    }

    const result = await ticketService.addEmployee(argument)
    res.status(201).json({
      message : "Registration Successfully",
      data: result
    });
   }
    
  } catch (error) {
    res.status(500).send("Internal Server Error");
  }
};

const employeeLogin = async (req, res) => {
  try {
    if (!req.emailExist) {
      return res.status(401).send("Email or password invalid");
    }

    const argument = { ...req.body };
    const {employeeId, isAdmin} = await ticketService.loginCredentials(argument);

    if (employeeId === -1) {
      return res.status(401).send("Email or password invalid");
    }

    const payload = { eid: employeeId };
    const token = jwt.sign(payload, "secretkey", { expiresIn: "2d" });
    const checkAdmin = isAdmin;

    res.cookie("token", "Bearer " + token, {
      sameSite: "strict",
      path: "/",
      expires: new Date(new Date().getTime() + 2 * 24 * 60 * 60 * 1000),
    });

    res.cookie("employeeId", employeeId, {
      sameSite: "strict",
      path: "/",
      expires: new Date(new Date().getTime() + 2 * 24 * 60 * 60 * 1000),
    });

    res.cookie("admin", checkAdmin.toString(), {
      sameSite: "strict",
      path: "/",
      expires: new Date(new Date().getTime() + 2 * 24 * 60 * 60 * 1000),
    });

    res.setHeader("Authorization", "Bearer " + token)
      .status(200)
      .send({
        token: "Bearer " + token,
        employeeId,
        admin: checkAdmin.toString(),
      });
  } catch (error) {
    res.status(500).send("Internal Server Error");
  }
};

const getTicketStatusSummary = async (req, res) => {
  try {
    const employeeId = req.params.employeeId;
    const result = await ticketService.getTicketStatusSummary(employeeId, req.adminRouter);
    res.status(200).json(result);
  } catch (error) {
      res.status(500).send("Internal Server Error");
  }
};

module.exports = {
  addTicket,
  deleteTicket,
  updateTicket,
  getAllTickets,
  getSingleTicket,
  employeeRegistration,
  employeeLogin,
  getTicketStatusSummary
};
