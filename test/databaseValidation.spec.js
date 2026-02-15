const { expect } = require('chai');
const sinon = require('sinon');

const Ticket = require('../dbModel/ticketSequelizeModel');
const Employee = require('../dbModel/employeeSequelizeModel');
const { checkTicketId, checkAdmin, checkEmailExist } = require('../ticket/validation/databaseValidation'); 

describe('Unit testing [checkTicketId] function', () => {
  let sandbox;
  beforeEach(() => {
    sandbox = sinon.createSandbox();
  });

  afterEach(() => {
    sandbox.restore();
  });

  it('Should return [false] if there is no isExist ticket with the given [ticketID]', async () => {
    const ticketId = 1;

    sandbox.stub(Ticket, 'count').resolves(0);

    const whereClause = { ticketId: ticketId, isExist: true };
  
    const result = await checkTicketId(ticketId);
  
    expect(result).to.be.false;
    expect(Ticket.count.calledOnceWithExactly({ where: whereClause })).to.be.true;
  });

  it('Should return [true] if there is an isExist ticket with the given [ticket ID]', async () => {
    const ticketId = 1;

    const whereClause = { ticketId: ticketId, isExist: true };

    sandbox.stub(Ticket, 'count').resolves(1);

    const result = await checkTicketId(ticketId);

    expect(result).to.be.true;
    expect(Ticket.count.calledOnceWithExactly({ where: whereClause })).to.be.true;
  });
});

describe('Unit testing for [checkAdmin] function', () => {
  let sandbox;

  beforeEach(() => {
    sandbox = sinon.createSandbox();
  });

  afterEach(() => {
    sandbox.restore();
  });

  it('Should return [true] if the employee with the given ID is an [admin]', async () => {
    const employeeId = 1;

    sandbox.stub(Employee, 'count').resolves(1);

    const whereClause = { employeeId: employeeId, adminRole: true };

    const result = await checkAdmin(employeeId);

    expect(result).to.be.true;
    expect(Employee.count.calledOnceWithExactly({where: whereClause})).to.be.true;
  });

  it('Should return [false] if the employee with the given ID is [not an admin]', async () => {
    const employeeId = 2;

    sandbox.stub(Employee, 'count').resolves(0);

    const whereClause = { employeeId: employeeId, adminRole: true };

    const result = await checkAdmin(employeeId);

    expect(result).to.be.false;
    expect(Employee.count.calledOnceWithExactly({ where: whereClause})).to.be.true;
  });
});

describe('Unit testing for [checkEmailExist] function', () => {
  let sandbox;

  beforeEach(() => {
    sandbox = sinon.createSandbox();
  });

  afterEach(() => {
    sandbox.restore();
  });

  it('Should return [true] if an employee with the given [email] exists', async () => {
    const email = 'test@example.com';

    sandbox.stub(Employee, 'count').resolves(1);

    const whereClause = { email: email };

    const result = await checkEmailExist(email);

    expect(result).to.be.true;
    expect(Employee.count.calledOnceWithExactly({ where: whereClause })).to.be.true;
  });

  it('Should return [false] if no employee with the given [email] exists', async () => {
    const email = 'nonexistent@example.com';

    sandbox.stub(Employee, 'count').resolves(0);

    const whereClause = { email: email };

    const result = await checkEmailExist(email);

    expect(result).to.be.false;
    expect(Employee.count.calledOnceWithExactly({ where: whereClause })).to.be.true;
  });

  it('Should return [false] if email is an empty string', async () => {
    const email = '';

    sandbox.stub(Employee, 'count').resolves(0);

    const whereClause = { email: email };

    const result = await checkEmailExist(email);

    expect(result).to.be.false;
    expect(Employee.count.calledOnceWithExactly({ where: whereClause })).to.be.true;
  });

  it('Should call Employee.count with correct parameters', async () => {
    const email = 'admin@company.com';

    sandbox.stub(Employee, 'count').resolves(1);

    await checkEmailExist(email);

    expect(Employee.count.calledOnce).to.be.true;
    expect(Employee.count.firstCall.args[0]).to.deep.equal({ where: { email: email } });
  });
});