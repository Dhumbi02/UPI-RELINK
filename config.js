require("dotenv").config();

module.exports = {
    JWT_SECRET: process.env.JWT_SECRET || "UPI_RELINK_SECRET"
};
