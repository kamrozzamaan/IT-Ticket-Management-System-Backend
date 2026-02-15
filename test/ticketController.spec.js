const { expect } = require("chai");
const sinon = require("sinon");
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');

const ticketService = require("../ticket/databaseService");
const {getAllTickets,deleteTicket,addTicket,employeeRegistration,getSingleTicket,updateTicket,employeeLogin} = require("../ticket/ticketController");

describe("Unit testing for [getAllTickets] function", () => {
  afterEach(() => {
    sinon.restore();
  });

  it("Should return a list of [Tickets]", async () => {
    const req = {
      params: { employeeId: "1" },
      query: { page: "1", search: "Keyboard" },
    };

    const res = {
      status: sinon.stub().returnsThis(),
      json: sinon.stub(),
    };

    const expectedTickets = [
      {
        ticketId: 3,
        ticketTitle: "Keyboard Problem",
        ticketDescription: '"B" key isnt working',
        imageName: "ticket_image_3.jpg",
        status: "In Progress",
        priority: "HIGH",
        isExist: true,
        employeeId: 1,
        createdAt: "2023-04-05T11:07:32.650Z",
        updatedAt: "2023-04-05T17:59:21.015Z",
      },
      {
        ticketId: 4,
        ticketTitle: "Keyboard Problem",
        ticketDescription: '"B" key isnt working',
        imageName: "ticket_image_3.jpg",
        status: "In Progress",
        priority: "HIGH",
        isExist: true,
        employeeId: 1,
        createdAt: "2023-04-05T11:07:32.650Z",
        updatedAt: "2023-04-05T17:59:21.015Z",
      },
    ];

    sinon.stub(ticketService, "getTickets").resolves({ tickets: expectedTickets, total: 2 });

    await getAllTickets(req, res);

    expect(res.status.calledWith(200)).to.be.true;
    expect(res.json.calledWith({ data: expectedTickets, count: 2 })).to.be.true;
    sinon.assert.calledOnce(ticketService.getTickets);
  });

  it("Should return error [500] when something error happened", async () => {
    const req = {
      params: { employeeId: "1" },
      query: { page: "1" },
    };

    const res = {
      status: sinon.stub().returnsThis(),
      send: sinon.stub(),
    };

    const error = new Error("Internal Server Error");

    sinon.stub(ticketService, "getTickets").rejects(error);

    await getAllTickets(req, res);

    expect(res.status.calledWith(500)).to.be.true;
    expect(res.send.calledWith("Internal Server Error")).to.be.true;
    sinon.assert.calledOnce(ticketService.getTickets);
  });
});

describe("Unit testing for [deleteTicket] function", () => {
  afterEach(() => {
    sinon.restore();
  });

  it("Should return status [203] and [message] after deleting a ticket as [admin]", async () => {
    const req = { admin: true, params: { ticketId: "1" } };
    const res = { status: sinon.stub().returnsThis(), send: sinon.stub() };
    const result = 1;

    sinon.stub(ticketService, "deleteTicketForAdmin").resolves(result);

    await deleteTicket(req, res);

    expect(res.status.calledOnceWith(203)).to.be.true;
    expect(res.send.calledOnceWith("Ticket deleted successfully")).to.be.true;
    sinon.assert.calledOnce(ticketService.deleteTicketForAdmin);
  });

  it("Should return status [203] and [message] after deleting a ticket as [employee]", async () => {
    const req = { admin: false, params: { ticketId: "2" } };
    const res = { status: sinon.stub().returnsThis(), send: sinon.stub() };
    const result = 1;

    sinon.stub(ticketService, "deleteTicketForEmployee").resolves(result);

    await deleteTicket(req, res);

    expect(res.status.calledOnceWith(203)).to.be.true;
    expect(res.send.calledOnceWith("Ticket deleted successfully")).to.be.true;
    sinon.assert.calledOnce(ticketService.deleteTicketForEmployee);
  });

  it("Should return status [404] and [message] when [unable] to [delete] ticket as [employee]", async () => {
    const req = { admin: false, params: { ticketId: "3" } };
    const res = { status: sinon.stub().returnsThis(), send: sinon.stub() };
    const result = 0;

    sinon.stub(ticketService, "deleteTicketForEmployee").resolves(result);

    await deleteTicket(req, res);

    expect(res.status.calledOnceWith(404)).to.be.true;
    expect(res.send.calledOnceWith("Can't delete this ticket")).to.be.true;
    sinon.assert.calledOnce(ticketService.deleteTicketForEmployee);
  });

  it("Should return status [404] and [message] when unable to [delete] ticket as an [admin]", async () => {
    const req = { admin: true, params: { ticketId: "3" } };
    const res = { status: sinon.stub().returnsThis(), send: sinon.stub() };
    const result = 0;

    sinon.stub(ticketService, "deleteTicketForAdmin").resolves(result);
  
    await deleteTicket(req, res);
  
    expect(res.status.calledOnceWith(404)).to.be.true;
    expect(res.send.calledOnceWith("Can't delete this ticket")).to.be.true;
    sinon.assert.calledOnce(ticketService.deleteTicketForAdmin);
  });
  
  it("Should return error [500] when something [error] happened", async () => {
    const req = { admin: true, params: { ticketId: "4" } };
    const res = { status: sinon.stub().returnsThis(), send: sinon.stub() };
    const error = new Error("Failed");

    sinon.stub(ticketService, "deleteTicketForAdmin").rejects(error);

    await deleteTicket(req, res);

    expect(res.status.calledOnceWith(500)).to.be.true;
    expect(res.send.calledOnceWith("Internal Server Error")).to.be.true;
    sinon.assert.calledOnce(ticketService.deleteTicketForAdmin);
  });
});

describe("Unit testing for [addTicket] function", () => {
  let req, res, sandbox;

  beforeEach(() => {
    sandbox = sinon.createSandbox();
    req = {
      params: {
        employeeId: 1,
      },
      body: {
        title: "keyboard",
        description: "keyboard problem",
        priority: "LOW",
      },
    };
    res = {
      status: sinon.stub().returnsThis(),
      json: sinon.stub(),
      send: sinon.stub(),
    };
  });

  afterEach(() => {
    sandbox.restore();
  });

  it("Should add a new ticket if everything is [valid], and if the employee [uploads an image]", async () => {
    req.file = {
      originalname: "keyboard.jpg",
      buffer: Buffer.from("keyboard"),
    };
    const addTicketStub = sandbox.stub(ticketService, "addTicket").resolves({
      ticketId: 12,
      title: "keyboard",
      description: "keyboard problem",
      priority: "LOW",
    });
    const updateTicketImageStub = sandbox.stub(ticketService, "updateTicketImage").resolves();
    const uploadTicketImageStub = sandbox.stub().resolves("ticket_image_12.jpg");

    await addTicket(req, res, uploadTicketImageStub);

    expect(addTicketStub.calledWith({
      title: "keyboard",
      description: "keyboard problem",
      priority: "LOW",
      employeeId: 1,
    })).to.be.true;

    expect(updateTicketImageStub.calledWith(12, "ticket_image_12.jpg")).to.be.true;
    expect(res.status.calledWith(201)).to.be.true;
    expect(res.json.calledWith({
      ticketDetails: {
        ticketId: 12,
        title: "keyboard",
        description: "keyboard problem",
        priority: "LOW",
        imageName: "ticket_image_12.jpg",
      },
    })).to.be.true;
  });

  it("Should add a new ticket issue if everything is [valid], and if the employee [does not upload an image]", async () => {
    const addTicketStub = sandbox.stub(ticketService, "addTicket").resolves({
      ticketId: 12,
      title: "keyboard",
      description: "keyboard problem",
      priority: "LOW",
    });

    await addTicket(req, res);

    expect(addTicketStub.calledWith({
      title: "keyboard",
      description: "keyboard problem",
      priority: "LOW",
      employeeId: 1,
    })).to.be.true;

    expect(res.status.calledWith(201)).to.be.true;

    expect(res.json.calledWith({
      ticketDetails: {
        ticketId: 12,
        title: "keyboard",
        description: "keyboard problem",
        priority: "LOW",
      },
    })).to.be.true;
  });

  it("Should return error [500] when something [error] happened", async () => {
    const error = new Error("Failed");
    sinon.stub(ticketService, "addTicket").rejects(error);

    await addTicket(req, res);

    expect(res.status.calledOnceWith(500)).to.be.true;
    expect(res.send.calledOnceWith("Internal Server Error")).to.be.true;
  });
});

describe("Unit testing for [employeeRegistration] function", () => {
  afterEach(() => {
    sinon.restore();
  });

  it("Should return status [201] and [message] when employee is successfully [registered]", async () => {
    const req = {
      body: { name: "admin", email: "admin@gmail.com", password: "123456" },
      emailExist: false,
    };

    const res = { status: sinon.stub().returnsThis(), json: sinon.stub() };
    const result = { name: "admin", email: "admin@gmail.com" };
    sinon.stub(ticketService, "addEmployee").resolves(result);

    await employeeRegistration(req, res);

    expect(res.status.calledOnceWith(201)).to.be.true;
    expect(res.json.calledOnceWith({ message: "Registration Successfully", data: result })).to.be.true;
    sinon.assert.calledOnce(ticketService.addEmployee);
  });

  it("should return status [409] and [message] when [email] already [exist]", async () => {
    const req = {
      body: { name: "admin", email: "admin@gmail.com", password: "123456" },
      emailExist: true,
    };
    const res = { status: sinon.stub().returnsThis(), send: sinon.stub() };
    sinon.stub(ticketService, "addEmployee").resolves({});
  
    await employeeRegistration(req, res);
  
    expect(res.status.calledOnceWith(409)).to.be.true;
    expect(res.send.calledOnceWith("User already exist")).to.be.true;
    sinon.assert.notCalled(ticketService.addEmployee);
  });
  
  it("Should return error [500] when something [error] happened", async () => {
    const req = {};
    const res = { status: sinon.stub().returnsThis(), send: sinon.stub() };
    const error = new Error("Failed");
    sinon.stub(ticketService, "addEmployee").rejects(error);

    await employeeRegistration(req, res);

    expect(res.status.calledOnceWith(500)).to.be.true;
    expect(res.send.calledOnceWith("Internal Server Error")).to.be.true;
  });
});

describe('Unit testing for [updateTicket] function', () => {
  let req, res, sandbox;

  beforeEach(() => {
    sandbox = sinon.createSandbox();
    req = {
      admin: false,
      params: {
        ticketId: '1'
      },
      body: {
        title: 'Laptop',
        description: 'Display Problem',
        status: 'Open',
        priority: 'LOW',
        imageName: 'laptpo.jpg'
      },
      file: {
        buffer: Buffer.from('laptpo')
      }
    };
    res = {
      status: sandbox.stub().returns({
        json: sandbox.stub()
      }),
      send: sandbox.stub()
    };
  });

  afterEach(() => {
    sandbox.restore();
  });

  it('Should update a [ticket] and save image file for an [employee]', async () => {
    const ticketDetails = {
      id: '1',
      title: 'Laptop',
      description: 'Display Problem',
      imageName: 'laptpo.jpg'
    };
    sandbox.stub(ticketService, 'upadateTicketForEmployee').resolves(ticketDetails);
    const writeFileStub = sandbox.stub(fs, 'writeFileSync');

    await updateTicket(req, res);

    expect(writeFileStub.calledOnceWith(path.join(__dirname, '..', 'asserts', 'images', 'laptpo.jpg'), Buffer.from('laptpo'))).to.be.true;
    expect(res.status.calledOnceWith(200)).to.be.true;
    expect(res.status().json.calledOnceWith({
      message: 'Ticket updated successfully',
      data: ticketDetails
    })).to.be.true;
  });

  it('Should update [status and priority] if [admin] wants', async () => {
    const ticketDetails = {
      id: '1',
      status: 'Open',
      priority: 'LOW'
    };
    sandbox.stub(ticketService, 'upadateTicketForAdmin').resolves(ticketDetails);
    const writeFileStub = sandbox.stub(fs, 'writeFileSync');

    req.admin = true;

    await updateTicket(req, res);

    expect(writeFileStub.called).to.be.false;
    expect(res.status.calledOnceWith(200)).to.be.true;
    expect(res.status().json.calledOnceWith({
      message: 'Ticket updated successfully',
      data: ticketDetails
    })).to.be.true;
  });

  it("Should return error [500] when something [error] happened", async () => {
    req.admin = true;
    const res = { status: sinon.stub().returnsThis(), send: sinon.stub() };
    const error = new Error("Failed");
    sinon.stub(ticketService, "upadateTicketForAdmin").rejects(error);

    await updateTicket(req, res);

    expect(res.status.calledOnceWith(500)).to.be.true;
    expect(res.send.calledOnceWith("Internal Server Error")).to.be.true;
  });
});

describe('Unit testing for [employeeLogin] function', function() {
  let req, res, loginCredentialsStub, jwtSignStub;

  beforeEach(function() {
    req = {
      body: {
        email: 'admin@gmail.com',
        password: '123456'
      },
      emailExist: true
    };
    res = {
      status: sinon.stub().returnsThis(),
      send: sinon.stub().returnsThis(),
      cookie: sinon.stub().returnsThis(),
      setHeader: sinon.stub().returnsThis()
    };
    loginCredentialsStub = sinon.stub(ticketService, 'loginCredentials');
    jwtSignStub = sinon.stub(jwt, 'sign');
  });

  afterEach(function() {
    sinon.restore();
  });

  it('Should return a [valid] token and [employeeID] for a [valid login]', async function() {
    const employeeId = 1;
    const isAdmin = true;
    const token = 'token';
    loginCredentialsStub.withArgs(req.body).resolves({employeeId,isAdmin});
    jwtSignStub.returns(token);

    await employeeLogin(req, res);

    expect(res.status.calledWith(200)).to.be.true;
    expect(res.send.calledWith({
      token: 'Bearer ' + token,
      employeeId,
      admin: isAdmin.toString()
    })).to.be.true;
    expect(res.cookie.calledThrice).to.be.true;
    expect(res.cookie.calledWith('token', 'Bearer ' + token, {
      sameSite: 'strict',
      path: '/',
      expires: sinon.match.instanceOf(Date)
    })).to.be.true;
    expect(res.cookie.calledWith('employeeId', employeeId, {
      sameSite: 'strict',
      path: '/',
      expires: sinon.match.instanceOf(Date)
    })).to.be.true;
    expect(res.cookie.calledWith('admin', isAdmin.toString(), {
      sameSite: 'strict',
      path: '/',
      expires: sinon.match.instanceOf(Date)
    })).to.be.true;
    expect(res.setHeader.calledWith('Authorization', 'Bearer ' + token)).to.be.true;
    expect(jwtSignStub.calledWith({eid: employeeId}, 'secretkey', {expiresIn: '2d'})).to.be.true;
  });

  it('Should return an [error] message for an [invalid] login', async function() {
    const employeeId = -1;
    const token = 'token';
    loginCredentialsStub.withArgs(req.body).resolves({ employeeId });
    jwtSignStub.returns(token);
  
    await employeeLogin(req, res);
  
    expect(res.status.calledWith(401)).to.be.true;
    expect(res.send.calledWith('Email or password invalid')).to.be.true;
    expect(res.cookie.called).to.be.false;
    expect(res.setHeader.called).to.be.false;
    expect(jwtSignStub.notCalled).to.be.true;
  });

  it('Should return error [500] when something [error] happened', async function() {
    const error = new Error('Internal Server Error');
    loginCredentialsStub.throws(error);
  
    await employeeLogin(req, res);
  
    expect(res.status.calledWith(500)).to.be.true;
    expect(res.send.calledWith('Internal Server Error')).to.be.true;
    expect(res.cookie.called).to.be.false;
    expect(res.setHeader.called).to.be.false;
    expect(jwtSignStub.notCalled).to.be.true;
  });
});

describe('Unit testing for [getSingleTicket] function', () => {
  let req, res;

  beforeEach(() => {
    req = {
      params: {
        employeeId: 1,
        ticketId: 1234,
      },
      adminCheck: true,
    };
    res = {
      status: sinon.stub().returnsThis(),
      send: sinon.stub(),
      json: sinon.stub(),
    };
  });

  afterEach(() => {
    sinon.restore();
  });

  it('Should return a [single ticket] with [200] status if [ticket Id] is [found]', async () => {
    const ticket = {
      dataValues: {
        id: 1234,
        title: 'Latop',
        description: ':Laptop display broken'
      }
    };
    sinon.stub(ticketService, 'getSingleTicket').resolves(ticket);

    await getSingleTicket(req, res);

    expect(res.status.calledWith(200)).to.be.true;
    expect(res.json.calledWith({
      data: {
        id: 1234,
        title: 'Latop',
        description: ':Laptop display broken',
        baseString: null
      },
    })).to.be.true;
  });

  it('Should return [404] if ticket is [not found]', async () => {
    sinon.stub(ticketService, 'getSingleTicket').resolves(null);

    await getSingleTicket(req, res);

    expect(res.status.calledWith(404)).to.be.true;
    expect(res.json.calledWith({
      error: 'Not a valid ticket Id',
    })).to.be.true;
  });

  it('Should return error [500] when something [error] happened', async () => {
    const error = new Error('Internal Server Error');
    sinon.stub(ticketService, 'getSingleTicket').throws(error);

    await getSingleTicket(req, res);

    expect(res.status.calledWith(500)).to.be.true;
    expect(res.send.calledWith('Internal Server Error')).to.be.true;
  });
});


