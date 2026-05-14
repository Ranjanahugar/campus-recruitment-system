const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
    companyName: { type: String, required: true },
    jobRole: { type: String, required: true },
    salaryLPA: { type: Number, required: true },
    minCgpa: { type: Number, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Job', jobSchema);
