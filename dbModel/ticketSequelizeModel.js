const {DataTypes } = require('sequelize');
const sequelize = require("./sequlizeDefine")

const Ticket = sequelize.define('ticket', {
    ticketId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      primaryKey: true,
      autoIncrement: true
    },
    ticketTitle: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    ticketDescription: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    imageName: {
      type: DataTypes.STRING,
      allowNull: true
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false
    },
    priority: {
      type: DataTypes.STRING,
      allowNull: false
    },
    isExist: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true
    },
    employeeId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'employee',
        key: 'employeeId'
      },
      onDelete: 'CASCADE'
    }
  }, {
    tableName: 'ticket',
    timestamps: true 
 });

module.exports = Ticket;