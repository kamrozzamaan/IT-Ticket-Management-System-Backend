const {DataTypes} = require('sequelize');
const sequelize = require("./sequlizeDefine")

const Employee = sequelize.define('employee', {
    employeeId: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      allowNull: false,
      autoIncrement: true
    },
    adminRole: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      allowNull: false
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true 
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false
    }
  }, {
    tableName: 'employee',
    timestamps: true
})

module.exports = Employee;