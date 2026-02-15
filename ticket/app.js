const express = require("express");
const passport = require("passport");
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const fs = require("fs")
const YAML = require('yaml')

require("./passport");
const employeeRouter = require("./routers/employeeRouter");
const authRouter = require("./routers/authRouter");
const adminRouter = require("./routers/adminRouter")

const app = express();
app.use(express.json());
app.use(passport.initialize());
app.use(cors({ origin: 'http://localhost:3001', credentials: true }));

const file  = fs.readFileSync('./api.yaml', 'utf8')

const swaggerDocument = YAML.parse(file)

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.use("/employees", employeeRouter);
app.use("/auth", authRouter);
app.use("/admins", adminRouter);

module.exports = app;