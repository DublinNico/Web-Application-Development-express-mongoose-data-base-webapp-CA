// Technology: Node.js Module System - CommonJS
// Technology: Mongoose - MongoDB Schema Definition
const mongoose = require("mongoose");
const Schema = mongoose.Schema;

// Mongoose Schema - Defines Data Structure and Validation Rules
const entrySchema = new Schema({
   // Schema Field Definitions - Data Types and Constraints
    title: {
        type: String,
        required: true,
    },
    shortDesc: {
        type: String,
        required: true
    },
    body: {
        type: String,
        required: true
    },
    image: {
        type: String,
        default: null
    }
}, { timestamps: true});

const Entry = mongoose.model("blogs", entrySchema);
module.exports = Entry;

