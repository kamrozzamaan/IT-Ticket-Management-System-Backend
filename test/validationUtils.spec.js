const expect = require('chai').expect;
const sinon = require('sinon');

const { validateEmployeeIdParameter,
    validateTicketIdParameter,
    validatePageNumberParameter, 
    checkEmailExist,
    setAdminRouter,
    checkAuthorizedUser,
    validatePostFields,
    validateUpdateFields,
    validateAuthFields
} = require("../ticket/validation/validationUtils");
const databaseValidation = require("../ticket/validation/databaseValidation")

describe('Unit testing for [validateEmployeeIdParameter] function', () => {
    it('Should return error [404] if employeeId is a string [a]', () => {
      const req = {
        params: {
          employeeId: "a"
        }
      };
      const res = {
        status: sinon.stub()
      };
      const next = sinon.stub();
  
      validateEmployeeIdParameter(req, res, next);
  
      expect(res.status.calledWith(404)).to.be.true;
      expect(next.called).to.be.false;
    });
  
    it('Should return error [404] if employeeId  is less than 1 [-1]', () => {
      const req = {
        params: {
          employeeId: -1
        }
      };
      const res = {
        status: sinon.stub()
      };
      const next = sinon.stub();
  
      validateEmployeeIdParameter(req, res, next);
  
      expect(res.status.calledWith(404)).to.be.true;
      expect(next.called).to.be.false;
    });
  
    it('Should call [next()] if employeeId is a valid positive number [1]', () => {
      const req = {
        params: {
          employeeId: 1
        }
      };
      const res = {
        status: sinon.stub()
      };
      const next = sinon.stub();
  
      validateEmployeeIdParameter(req, res, next);
  
      expect(res.status.called).to.be.false;
      expect(next.calledOnce).to.be.true;
    });
});

describe('Unit testing for [validateTicketIdParameter] function', () => {
  it('Should return error [404] if ticketId is not a valid string [q]', () => {
    const req = {
      params: {
        ticketId: "a"
      }
    };
    const res = {
      status: sinon.stub()
    };
    const next = sinon.stub();

    validateTicketIdParameter(req, res, next);

    expect(res.status.calledWith(404)).to.be.true;
    expect(next.called).to.be.false;
  });

  it('Should return error [404] if ticketId is less than 1 [-1]', () => {
    const req = {
      params: {
        ticketId: -1
      }
    };
    const res = {
      status: sinon.stub()
    };
    const next = sinon.stub();

    validateTicketIdParameter(req, res, next);

    expect(res.status.calledWith(404)).to.be.true;
    expect(next.called).to.be.false;
  });

  it('Should call [next()] if ticketId is a valid positive integer [1]', () => {
    const req = {
      params: {
        ticketId: 1
      }
    };
    const res = {
      status: sinon.stub()
    };
    const next = sinon.stub();

    validateTicketIdParameter(req, res, next);

    expect(next.calledOnce).to.be.true;
  });
});

describe('Unit testing for [validatePageNumberParameter] function', () => {
  it('Should return error [404] if page number is a string [abc]', () => {
    const req = {
      query: {
        page: 'abc'
      }
    };
    const res = {
      status: sinon.stub()
    };
    const next = sinon.stub();

    validatePageNumberParameter(req, res, next);

    expect(res.status.calledWith(404)).to.be.true;
    expect(next.called).to.be.false;
  });

  it('Should return error [404] if page number is less than 1 [0]', () => {
    const req = {
      query: {
        page: -1
      }
    };
    const res = {
      status: sinon.stub()
    };
    const next = sinon.stub();

    validatePageNumberParameter(req, res, next);

    expect(res.status.calledWith(404)).to.be.true;
    expect(next.called).to.be.false;
  });

  it('Should call [next()] if page number is a valid positive integer [1]', () => {
    const req = {
      query: {
        page: 1
      }
    };
    const res = {
      status: sinon.stub(),
    };
    const next = sinon.stub();

    validatePageNumberParameter(req, res, next);

    expect(res.status.called).to.be.false;
    expect(next.calledOnce).to.be.true;
  });
});

describe('Unit testing for [checkEmailExist] function', () => {
    it('Should set [req.emailExist] to [true] and call [next] if email exists', async () => {
      const req = {
        body: {
          email: 'test@example.com'
        }
      };
      const res = {};
      const next = sinon.stub();
      
      const checkEmailExistStub = sinon.stub(databaseValidation, 'checkEmailExist').resolves(true);
      
      await checkEmailExist(req, res, next);
      
      expect(checkEmailExistStub.calledOnceWith('test@example.com')).to.be.true;
      expect(req.emailExist).to.be.true;
      expect(next.calledOnce).to.be.true;
      
      checkEmailExistStub.restore();
    });
    
    it('Should set [req.emailExist] to [false] and call [next] if email does not exist', async () => {
      const req = {
        body: {
          email: 'test@example.com'
        }
      };
      const res = {};
      const next = sinon.stub();
      
      const checkEmailExistStub = sinon.stub(databaseValidation, 'checkEmailExist').resolves(false);
      
      await checkEmailExist(req, res, next);
      
      expect(checkEmailExistStub.calledOnceWith('test@example.com')).to.be.true;
      expect(req.emailExist).to.be.false;
      expect(next.calledOnce).to.be.true;
      
      checkEmailExistStub.restore();
    });
});

describe('Unit testing for [setAdminRouter] function', () => {
  it('Should set [req.adminRouter] to true and call [next()] if req.admin is true', () => {
    const req = { admin: true };
    const res = { status: sinon.stub() };
    const next = sinon.stub();

    setAdminRouter(req, res, next);

    expect(req.adminRouter).to.be.true;
    expect(next.calledOnce).to.be.true;
    expect(res.status.called).to.be.false;
  });

  it('Should return error [404] if [req.admin] is false', () => {
    const req = { admin: false };
    const res = { status: sinon.stub().returns({ json: sinon.spy() }) };
    const next = sinon.stub();

    setAdminRouter(req, res, next);

    expect(res.status.calledWith(404)).to.be.true;
    expect(res.status().json.calledWith({ error: "Unauthorized" })).to.be.true;
    expect(req.adminRouter).to.be.undefined;
    expect(next.called).to.be.false;
  });
});

describe('Unit testing for [checkAuthorizedUser] function', () => {
    it('Should call [next()] if user is [authorized]', () => {
      const req = { user: { employeeId: 1 }, params: { employeeId: 1 } };
      const res = { status: sinon.stub().returns({ json: sinon.spy() }) };
      const next = sinon.stub();
  
      checkAuthorizedUser(req, res, next);
  
      expect(next.calledOnce).to.be.true;
      expect(res.status.called).to.be.false;
    });
  
    it('Should return error [403] if user is [not authorized]', () => {
      const req = { user: { employeeId: 1 }, params: { employeeId: 2 } };
      const res = { status: sinon.stub().returns({ json: sinon.spy() }) };
      const next = sinon.stub();
  
      checkAuthorizedUser(req, res, next);
  
      expect(res.status.calledWith(403)).to.be.true;
      expect(res.status().json.calledWith({ message: "Unauthorized" })).to.be.true;
      expect(next.called).to.be.false;
    });
  });

describe('Unit testing for [validateAuthFields] function', () => {
  const req = { body: {} };
  const res = { status: sinon.stub().returns({ json: sinon.spy() }) };
  const next = sinon.stub();
  
  it('Should return [400] if [invalid] fields are provided', () => {
    req.body = { email: 'invalid email', password: '' };
    validateAuthFields(['email', 'password'])(req, res, next);
  
    expect(res.status.calledWith(400)).to.be.true;
    expect(res.status().json.calledOnce).to.be.true;
    expect(next.called).to.be.false;
  });
  
  it('Should call [next()] if [valid] fields are provided', () => {
    req.body = { email: 'adming@gmail.com', password: '123456' };
    validateAuthFields(['email', 'password'])(req, res, next);
  
    expect(next.calledOnce).to.be.true;
  });
});

describe('Unit testing for [validatePostFields] function', () => {
    it('Should return error [400] if ticket input post fields are [invalid]', () => {
      const req = { body: {} };
      const res = { status: sinon.stub().returns({ json: sinon.spy() }) };
      const next = sinon.stub();
  
      validatePostFields(req, res, next);
  
      expect(res.status.calledWith(400)).to.be.true;
      expect(res.status().json.called).to.be.true;
      expect(next.called).to.be.false;
    });
  
    it('Should call [next()] if ticket input post fields are [valid]', () => {
        const req = { body: { title: 'Test ticket', description: 'This is a test ticket', priority : 'LOW'  } };
        const res = {}
        const next = sinon.stub();
      
        validatePostFields(req, res, next);

        expect(next.calledOnce).to.be.true;
    });
});

describe('Unit testing for [validateUpdateFields] function', () => {
    it('Should call [next()] if employee gives [valid] input field in update', () => {
        const req = { admin: false, body: { title : 'hello', description: 'sjsnsnisnssins' , priority : 'LOW' } };
        const res = { status: sinon.stub().returnsThis(), json: sinon.spy() };
        const next = sinon.stub();
        validateUpdateFields(req, res, next);
        
        expect(next.calledOnce).to.be.true;
        expect(res.status.called).to.be.false;
      });

    it('Should return error [400]  if employee gives [invalid] input field in update', () => {
        const req = { admin: false, body: { title : 'hello', description: 'sjsnsnisnssins' , priority : 'sbs' } };
        const res = { status: sinon.stub().returnsThis(), json: sinon.spy() };
        const next = sinon.stub();
        
        validateUpdateFields(req, res, next);
        
        expect(res.status.calledWith(400)).to.be.true;
        expect(res.status().json.called).to.be.true;
        expect(next.called).to.be.false;
    });

    it('Should return error [400] if admin give [invalid] input field in update', () => {
      const req = { admin: true, body: { status: '1ws' } };
      const res = { status: sinon.stub().returnsThis(), json: sinon.spy() };
      const next = sinon.stub();
  
      validateUpdateFields(req, res, next);
  
      expect(res.status.calledOnceWith(400)).to.be.true;
      expect(res.json.calledOnce).to.be.true;
      expect(next.called).to.be.false;
    });
  
    it('Should call [next()] if adming give [valid] input field in update', () => {
      const req = { admin: true, body: { priority : 'LOW', status: 'Open' } };
      const res = {};
      const next = sinon.stub();
  
      validateUpdateFields(req, res, next);
  
      expect(next.calledOnce).to.be.true;
    });
});
  

  
  

  
