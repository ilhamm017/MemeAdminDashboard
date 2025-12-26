const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Meme = sequelize.define('Meme', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    sourceUrl: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            isUrl: true
        },
        unique: true
    },
    title: {
        type: DataTypes.STRING,
        allowNull: true
    },
    platform: {
        type: DataTypes.STRING,
        allowNull: true
    },
    category: {
        type: DataTypes.STRING,
        allowNull: true
    },
    subcategory: {
        type: DataTypes.STRING,
        allowNull: true
    },
    status: {
        type: DataTypes.ENUM('Draft', 'Ready', 'Posted', 'Archived'),
        defaultValue: 'Draft'
    },
    viralScore: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    notes: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    // Media attachment fields
    localPath: {
        type: DataTypes.STRING,
        allowNull: true
    },
    downloadStatus: {
        type: DataTypes.ENUM('Pending', 'In Progress', 'Success', 'Failed'),
        defaultValue: 'Pending'
    },
    errorMessage: {
        type: DataTypes.STRING,
        allowNull: true
    },
    savedAt: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    }
}, {
    timestamps: true
});

module.exports = Meme;
