const sinon = require("sinon");
const chai = require("chai");
const bcrypt = require("bcryptjs");
const { Op } = require('sequelize');

const { expect } = chai;

const {
  getTickets,
  getSingleTicket,
  updateTicketImage,
  loginCredentials,
  upadateTicketForAdmin,
  deleteTicketForAdmin,
  upadateTicketForEmployee,
  addTicket,
  addEmployee,
  deleteTicketForEmployee,
  getTicketStatusSummary,
} = require("../ticket/databaseService");
const Ticket = require("../dbModel/ticketSequelizeModel");
const Employee = require("../dbModel/employeeSequelizeModel");

describe('Unit testing for [getTickets] function', () => {
  let sandbox;

  const expectedTickets = [
    {
      ticketId: 3,
      ticketTitle: 'Keyboard Problem',
      ticketDescription: '"B" key isnt working',
      imageName: 'ticket_image_3.jpg',
      status: 'In Progress',
      priority: 'HIGH',
      isExist: true,
      employeeId: 1,
      createdAt: '2023-04-05T11:07:32.650Z',
      updatedAt: '2023-04-05T17:59:21.015Z',
    },
    {
      ticketId: 4,
      ticketTitle: 'Problem',
      ticketDescription: '"B" key isnt working',
      imageName: 'ticket_image_3.jpg',
      status: 'In Progress',
      priority: 'HIGH',
      isExist: true,
      employeeId: 1,
      createdAt: '2023-04-05T11:07:32.650Z',
      updatedAt: '2023-04-05T17:59:21.015Z',
    },
  ];

  beforeEach(() => {
    sandbox = sinon.createSandbox();
  });

  afterEach(() => {
    sandbox.restore();
  });

  it('Should throw an [error] for invalid input values', async () => {
    let argument = { employeeId: 'abc', page: 1, limit: 5 };
    let isAdminRoute = false;
  
    try {
      await getTickets(argument, isAdminRoute);

      expect.fail('Expected an error to be thrown');
    } catch (error) {
      expect(error.message).to.include('invalid input syntax for type integer');
    }
  
    argument = { employeeId: 1, page: 'abc', limit: 5 };
  
    try {
      await getTickets(argument, isAdminRoute);

      expect.fail('Expected an error to be thrown');
    } catch (error) {
      expect(error.message).to.include('column "nan" does not exist');
    }
  
    argument = { employeeId: 1, page: 1, limit: 'abc' };
  
    try {
      await getTickets(argument, isAdminRoute);

      expect.fail('Expected an error to be thrown');
    } catch (error) {
      expect(error.message).to.include('column "nan" does not exist');
    }
  });
  
  it('Should return an empty if [search] contains non-alphanumeric characters', async () => {
    const argument = { employeeId: 1, page: 1, limit: 5, search: 'aa/' };
    isAdminRoute = false
  
    const result = await getTickets(argument, isAdminRoute);

    expect(result.tickets).to.deep.equal([]);
    expect(result.total).to.equal(0);
  });

  it('Should return all existing [tickets] if [isAdminRoute] is true and [search] parameter is not provided', async () => {
    const argument = { employeeId: 1, page: 1, limit: 5 };
    const isAdminRoute = true;

    const findAllStub = sandbox.stub(Ticket, 'findAndCountAll').resolves({
      count: 2,
      rows: expectedTickets,
    });

    const result = await getTickets(argument, isAdminRoute);

    expect(result.tickets).to.deep.equal(expectedTickets);
    expect(result.total).to.equal(2);
    expect(
      findAllStub.calledOnceWithExactly({
        where: { isExist: true },
        offset: 0,
        limit: 5,
      })
    ).to.be.true;
  });

  it('Should return all existing [tickets] for the specified employee if [isAdminRoute] is false and [search] parameter is not provided', async () => {
    const argument = { employeeId: 1, page: 1, limit: 5 };
    const isAdminRoute = false;

    const findAndCountAllStub = sandbox.stub(Ticket, 'findAndCountAll').resolves({
      count: 2,
      rows: expectedTickets,
    });

    const result = await getTickets(argument, isAdminRoute);

    expect(result.tickets).to.deep.equal(expectedTickets);
    expect(result.total).to.equal(2);
    expect(
      findAndCountAllStub.calledOnceWithExactly({
        where: { isExist: true, employeeId: 1 },
        offset: 0,
        limit: 5,
      })
    ).to.be.true;
  });

  it('Should return filtered [tickets] based on [search] parameter if provided', async () => {
    const argument = { employeeId: 1, page: 1, limit: 5, search: 'Keyboard' };
    const isAdminRoute = true;
  
    const findAllStub = sandbox.stub(Ticket, 'findAndCountAll');
  
    let filteredTickets;

    findAllStub.callsFake(async () => {
      filteredTickets = await expectedTickets.filter(
        (ticket) =>
          ticket.ticketTitle.includes(argument.search)
      );
    
      return {
        count: filteredTickets.length,
        rows: filteredTickets,
      };
    });
    
    const result = await getTickets(argument, isAdminRoute);

    expect(result.tickets).to.equal(filteredTickets);
    expect(result.total).to.equal(1);
  });
});

describe("Unit testing for [getSingleTicket] function", () => {
  let sandbox;

  const expectedTicket = {
    ticketId: 3,
    ticketTitle: "Keyboard Problem",
    ticketDescription: '"B" key isn\'t working',
    imageName: "ticket_image_3.jpg",
    status: "In Progress",
    priority: "HIGH",
    isExist: true,
    employeeId: 1,
    createdAt: "2023-04-05T11:07:32.650Z",
    updatedAt: "2023-04-05T17:59:21.015Z",
  };

  beforeEach(() => {
    sandbox = sinon.createSandbox();
  });

  afterEach(() => {
    sandbox.restore();
  });

  it("should return a [ticket] for an [employee]", async () => {
    const employeeId = 1;
    const ticketId = 3;
    const adminCheck = false;

    sandbox.stub(Ticket, "findOne").resolves(expectedTicket);

    const result = await getSingleTicket({ employeeId, ticketId, adminCheck });

    expect(result).to.equal(expectedTicket);
    expect(
      Ticket.findOne.calledOnceWithExactly({
        where: {
          isExist: true,
          employeeId: employeeId,
          ticketId: ticketId,
        },
      })
    ).to.be.true;
  });

  it("Should return a [ticket] for an [admin]", async () => {
    const ticketId = 3;
    const adminCheck = true;

    sandbox.stub(Ticket, "findOne").resolves(expectedTicket);

    const result = await getSingleTicket({ ticketId, adminCheck });

    expect(result).to.equal(expectedTicket);
    expect(
      Ticket.findOne.calledOnceWithExactly({
        where: {
          isExist: true,
          ticketId: ticketId,
        },
      })
    ).to.be.true;
  });
});

describe("Unit testing for [updateTicketImage] function", () => {
  let sandbox;

  beforeEach(() => {
    sandbox = sinon.createSandbox();
  });

  afterEach(() => {
    sandbox.restore();
  });

  it("Should update the [ticket's image] name", async () => {
    const ticketId = 1;
    const newFilePath = `/asserts/images/ticket_image_${ticketId}`;

    const ticketUpdateStub = sandbox.stub(Ticket, "update").resolves([1]);

    await updateTicketImage(ticketId, newFilePath);

    expect(
      ticketUpdateStub.calledOnceWith(
        { imageName: newFilePath },
        { where: { ticketId: ticketId } }
      )
    ).to.be.true;
  });
});

describe("Unit testing for [loginCredentials] function", () => {
  let sandbox;

  beforeEach(() => {
    sandbox = sinon.createSandbox();
  });

  afterEach(() => {
    sandbox.restore();
  });

  it("Should return [employeeID] and [isAdmin] value if login credentials are [valid]", async () => {
    const email = "kamru@gmail.com";
    const password = "password";
    const isAdmin = true;
    const employee = {
      employeeId: 1,
      email,
      password: await bcrypt.hash(password, 10),
      adminRole: isAdmin
    };

    const findOneStub = sandbox.stub(Employee, "findOne").resolves(employee);
    const compareStub = sandbox.stub(bcrypt, "compare").resolves(true);

    const result = await loginCredentials({ email, password });

    expect(findOneStub.calledOnceWith({ where: { email } })).to.be.true;
    expect(compareStub.calledOnceWith(password, employee.password)).to.be.true;
    expect(result).to.eql({ employeeId: employee.employeeId, isAdmin: isAdmin });
  });

  it("Should return [-1] and [isAdmin as null] if login credentials are [invalid]", async () => {
    const email = "kamru@gmail.com";
    const password = "password";
    const isAdmin = false;
    const employee = {
      employeeId: 1,
      email,
      password: await bcrypt.hash("abcdef", 10),
      adminRole: isAdmin
    };

    const findOneStub = sandbox.stub(Employee, "findOne").resolves(employee);
    const compareStub = sandbox.stub(bcrypt, "compare").resolves(false);

    const result = await loginCredentials({ email, password });

    expect(findOneStub.calledOnceWith({ where: { email } })).to.be.true;
    expect(compareStub.calledOnceWith(password, employee.password)).to.be.true;
    expect(result).to.eql({ employeeId: -1, isAdmin: isAdmin });
  });
});

describe("Unit testing for [deleteTicketForEmployee] function", () => {
  let sandbox;

  beforeEach(() => {
    sandbox = sinon.createSandbox();
  });

  afterEach(() => {
    sandbox.restore();
  });

  it("Should [delete] the ticket and return the count of [updated rows]", async () => {
    const ticketId = 1;

    const updateStub = sandbox
      .stub(Ticket, "update")
      .resolves([1]);

    const result = await deleteTicketForEmployee(ticketId);

    expect(
      updateStub.calledOnceWith(
        { isExist: false },
        {
          where: {
            ticketId: ticketId,
            isExist: true,
            status: {
              [Op.or]: ['Open', 'Closed']
            }
          },
          returning: true
        }
      )
    ).to.be.true;

    expect(result).to.equal(1);
  });

  it("Should return [0] if the [ticket] is not [found] or [already deleted]", async () => {
    const ticketId = 1;

    const updateStub = sandbox
      .stub(Ticket, "update")
      .resolves([0]);

    const result = await deleteTicketForEmployee(ticketId);

    expect(
      updateStub.calledOnceWith(
        { isExist: false },
        {
          where: {
            ticketId: ticketId,
            isExist: true,
            status: {
              [Op.or]: ['Open', 'Closed']
            }
          },
          returning: true
        }
      )
    ).to.be.true;

    expect(result).to.equal(0);
  });
});

describe("Unit testing for [deleteTicketForAdmin] function", () => {
  let sandbox;

  beforeEach(() => {
    sandbox = sinon.createSandbox();
  });

  afterEach(() => {
    sandbox.restore();
  });

  it("Should [delete] the ticket and return the count of [updated rows]", async () => {
    const ticketId = 1;
    const updatedCount = 1;

    const updateStub = sandbox
      .stub(Ticket, "update")
      .resolves([updatedCount]);

    const result = await deleteTicketForAdmin(ticketId);

    expect(
      updateStub.calledOnceWith(
        { isExist: false },
        { where: { ticketId: ticketId, isExist: true } }
      )
    ).to.be.true;

    expect(result).to.equal(updatedCount);
  });

  it("Should return [0] if the ticket is not [found] or [already deleted]", async () => {
    const ticketId = 1;
    const updatedCount = 0;

    const updateStub = sandbox
      .stub(Ticket, "update")
      .resolves([updatedCount]);

    const result = await deleteTicketForAdmin(ticketId);

    expect(
      updateStub.calledOnceWith(
        { isExist: false },
        { where: { ticketId: ticketId, isExist: true } }
      )
    ).to.be.true;

    expect(result).to.equal(updatedCount);
  });
});

describe("Unit testing for [upadateTicketForAdmin] function", () => {
  let sandbox;

  beforeEach(() => {
    sandbox = sinon.createSandbox();
  });

  afterEach(() => {
    sandbox.restore();
  });

  it("Should [update] the ticket and return the specific [ticket]", async () => {
    const ticketId = 1;
    const status = "Closed";
    const priority = "HIGH";

    const updatedTicket = { ticketId: ticketId, status, priority };

    const updateStub = sandbox
      .stub(Ticket, "update")
      .resolves([1, [updatedTicket]]);

    const argument = {
      ticketId: ticketId,
      status: status,
      priority: priority,
    };

    const result = await upadateTicketForAdmin(argument);

    expect(
      updateStub.calledOnceWith(
        { status, priority },
        { where: { ticketId: ticketId }, returning: true }
      )
    ).to.be.true;

    expect(result).to.deep.equal(updatedTicket);
  });

});

describe("Unit testing for [upadateTicketForEmployee] function", () => {
  let sandbox;

  beforeEach(() => {
    sandbox = sinon.createSandbox();
  });

  afterEach(() => {
    sandbox.restore();
  });

  it("Should [update] the ticket and return the [specific ticket]", async () => {
    const ticketId = 1;
    const title = "New Title";
    const description = "New Description";
    const priority = "HIGH";

    const updateStub = sandbox.stub(Ticket, "update").resolves([1, [{ ticketId: ticketId, ticketTitle: title, ticketDescription: description, priority: priority }]]);

    const argument = {
      ticketId: ticketId,
      title: title,
      description: description,
      priority: priority,
    };
    const result = await upadateTicketForEmployee(argument);

    expect(
      updateStub.calledOnceWith(
        { ticketTitle: title, ticketDescription: description, priority},
        { where: { ticketId: ticketId }, returning: true }
      )
    ).to.be.true;

    expect(result).to.deep.equal({ ticketId: ticketId, ticketTitle: title, ticketDescription: description, priority });
  });
});

describe("Unit testing for [addTicket] function", () => {
  let sandbox;

  beforeEach(() => {
    sandbox = sinon.createSandbox();
  });

  afterEach(() => {
    sandbox.restore();
  });

  it("Should [create] new [ticket] and return this", async () => {
    const data = {
      title: "Mouse Problem",
      description: "Dont know what is problen",
      priority: "HIGH",
      employeeId: 1,
    };

    const createdTicket = { ticketId: 1, ...data };
    const createStub = sandbox.stub(Ticket, "create").resolves(createdTicket);

    const result = await addTicket(data);

    expect(
      createStub.calledOnceWith(
        sinon.match({
          ticketTitle: data.title,
          status: "Open",
          ticketDescription: data.description,
          priority: data.priority,
          employeeId: data.employeeId,
          isExist: true,
        })
      )
    ).to.be.true;
    expect(result).to.deep.equal(createdTicket);
  });
});

describe("Unit testing for [addEmployee] function", () => {
  let sandbox;

  beforeEach(() => {
    sandbox = sinon.createSandbox();
  });

  afterEach(() => {
    sandbox.restore();
  });

  it("Should [create] and return crated [employee's details]", async () => {
    const argument = {
      email: "kamru@gmail.com",
      name: "kamrozzaman",
      password: "password",
      isAdmin: false,
    };

    const hashedPassword = await bcrypt.hash(argument.password, 10);
    argument.password = hashedPassword;
    const createdEmployee = { id: 1, ...argument };
    const createStub = sandbox
      .stub(Employee, "create")
      .resolves(createdEmployee);

    const result = await addEmployee(argument);

    expect(createStub.callCount).to.equal(1);
    expect(result).to.deep.equal({
      id: createdEmployee.id,
      email: createdEmployee.email,
      name: createdEmployee.name,
      adminRole: createdEmployee.adminRole,
    });
  });
});

describe("Unit testing for [getTicketStatusSummary] function", () => {
  let sandbox;

  beforeEach(() => {
    sandbox = sinon.createSandbox();
  });

  afterEach(() => {
    sandbox.restore();
  });

  it("Should return aggregated counts for admin (all tickets)", async () => {
    const stubResult = { total: '3', open: '1', closed: '1', inProgress: '1' };

    const findOneStub = sandbox.stub(Ticket, "findOne").resolves(stubResult);

    const result = await getTicketStatusSummary(1, true);

    expect(findOneStub.calledOnce).to.be.true;
    const passedWhere = Ticket.findOne.firstCall.args[0].where;
    expect(passedWhere).to.deep.equal({ isExist: true });
    expect(result).to.deep.equal({ total: 3, open: 1, closed: 1, inProgress: 1 });
  });

  it("Should return aggregated counts for a specific employee", async () => {
    const employeeId = 2;
    const stubResult = { total: '2', open: '0', closed: '1', inProgress: '1' };

    const findOneStub = sandbox.stub(Ticket, "findOne").resolves(stubResult);

    const result = await getTicketStatusSummary(employeeId, false);

    expect(findOneStub.calledOnce).to.be.true;
    const passedWhere = Ticket.findOne.firstCall.args[0].where;
    expect(passedWhere).to.deep.equal({ isExist: true, employeeId: employeeId });
    expect(result).to.deep.equal({ total: 2, open: 0, closed: 1, inProgress: 1 });
  });

  it("Should return all zeros when no tickets exist", async () => {
    const stubResult = { total: '0', open: '0', closed: '0', inProgress: '0' };

    const findOneStub = sandbox.stub(Ticket, "findOne").resolves(stubResult);

    const result = await getTicketStatusSummary(1, false);

    expect(result).to.deep.equal({ total: 0, open: 0, closed: 0, inProgress: 0 });
  });

  it("Should handle null result and return all zeros", async () => {
    const findOneStub = sandbox.stub(Ticket, "findOne").resolves(null);

    const result = await getTicketStatusSummary(1, false);

    expect(result).to.deep.equal({ total: 0, open: 0, closed: 0, inProgress: 0 });
  });

  it("Should return correct counts with only one status", async () => {
    const stubResult = { total: '5', open: '5', closed: '0', inProgress: '0' };

    sandbox.stub(Ticket, "findOne").resolves(stubResult);

    const result = await getTicketStatusSummary(3, false);

    expect(result).to.deep.equal({ total: 5, open: 5, closed: 0, inProgress: 0 });
  });

  it("Should parse string aggregate values to integers correctly", async () => {
    const stubResult = { total: '10', open: '3', closed: '4', inProgress: '3' };

    sandbox.stub(Ticket, "findOne").resolves(stubResult);

    const result = await getTicketStatusSummary(1, true);

    expect(result).to.deep.equal({ total: 10, open: 3, closed: 4, inProgress: 3 });
    expect(typeof result.total).to.equal('number');
    expect(typeof result.open).to.equal('number');
  });
});
