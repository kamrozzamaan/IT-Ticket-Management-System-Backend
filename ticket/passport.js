const JwtStrategy = require("passport-jwt").Strategy,
  ExtractJwt = require("passport-jwt").ExtractJwt;
const passport = require("passport");

const Employee = require("../dbModel/employeeSequelizeModel");

const opts = {};
opts.jwtFromRequest = ExtractJwt.fromAuthHeaderAsBearerToken();
opts.secretOrKey = "secretkey";

passport.use(
    new JwtStrategy(opts, function (jwt_payload, done) {
      Employee.findOne({
          where: { employeeId: jwt_payload.eid }
        }).then(user => {
          if (user) {
            return done(null, user);
          } else {
            return done(null, false);
          }
        }).catch(err => {
          return done(err, false);
        });
    })
  );