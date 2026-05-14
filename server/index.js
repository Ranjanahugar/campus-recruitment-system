const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const connectDB = require('./db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST']
    }
});

app.use(cors());
app.use(express.json());

connectDB();
console.log("MY SECRET IS:", process.env.JWT_SECRET);
const Student = require('./models/Student');

app.post('/api/students/register', async (req, res) => {
    try {
        const { name, usn, branch, cgpa,password } = req.body;

        const existingStudent = await Student.findOne({ usn });
        if (existingStudent) {
            return res.status(400).json({ error: 'Student with this USN already registered' });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const student = new Student({ name, usn, branch, cgpa ,password:hashedPassword});
        await student.save();

        res.status(201).json({ message: 'Registration successful!', student });
    } catch (error) {
        res.status(500).json({ error: 'Server error during registration' });
    }
});

const Job = require('./models/Job');

app.post('/api/jobs', async (req, res) => {
    try {
        const { companyName, jobRole, salaryLPA, minCgpa } = req.body;
        const job = new Job({ companyName, jobRole, salaryLPA, minCgpa });
        await job.save();
        res.status(201).json({ message: 'Job posted successfully!', job });
    } catch (error) {
        res.status(500).json({ error: 'Failed to post job' });
    }
});

app.get('/api/jobs', async (req, res) => {
    try {
        const jobs = await Job.find().sort({ createdAt: -1 });
        res.json(jobs);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch jobs' });
    }
});

const Application = require('./models/Application');
const verifyToken = require('./middleware/auth');

app.post('/api/apply', verifyToken, async (req, res) => {
    try {
        const { jobId } = req.body;

        const authenticatedUSN = req.user.usn;

        const student = await Student.findOne({
            usn: authenticatedUSN
        });

        if (!student) {
            return res.status(404).json({
                error: 'Student not found'
            });
        }

        const existingApp = await Application.findOne({
            jobId,
            studentId: student._id
        });

        if (existingApp) {
            return res.status(400).json({
                error: 'Already applied'
            });
        }

        const application = new Application({
            jobId,
            studentId: student._id
        });

        await application.save();

        res.status(201).json({
            message: 'Applied successfully!'
        });

    } catch (error) {
        res.status(500).json({
            error: 'Server error while applying'
        });
    }
});

app.get('/api/jobs/:id/applicants', async (req, res) => {
    try {
        const applications = await Application.find({ jobId: req.params.id }).populate('studentId', 'name usn cgpa branch');
        const formattedApplicants = applications.map(app => {
            if (!app.studentId) return null;
            return {
                _id: app.studentId._id,
                name: app.studentId.name,
                usn: app.studentId.usn,
                cgpa: app.studentId.cgpa,
                branch: app.studentId.branch,
                applicationId: app._id,
                status: app.status
            };
        }).filter(app => app !== null);
        res.json(formattedApplicants);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch applicants' });
    }
});

app.put('/api/applications/:id/status', async (req, res) => {
    try {
        const { status } = req.body;
        const application = await Application.findByIdAndUpdate(req.params.id, { status }, { new: true });
        if (!application) return res.status(404).json({ error: 'Application not found' });
        res.json({ message: 'Status updated', application });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update status' });
    }
});

app.get('/api/students', async (req, res) => {
    try {
        const students = await Student.find().sort({ createdAt: -1 });
        res.json(students);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch students' });
    }
});

app.delete('/api/students/:id', async (req, res) => {
    try {
        const deletedStudent = await Student.findByIdAndDelete(req.params.id);
        if (!deletedStudent) return res.status(404).json({ error: 'Student not found' });
        res.json({ message: 'Student deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete student' });
    }
});

app.get('/api/students/:usn', async (req, res) => {
    try {
        const student = await Student.findOne({ usn: req.params.usn.toUpperCase() });
        if (!student) return res.status(404).json({ error: 'Student not found' });
        res.json(student);
    } catch (error) {
        res.status(500).json({ error: 'Server error fetching student profile' });
    }
});

app.get('/api/students/:usn/applications', async (req, res) => {
    try {
        const student = await Student.findOne({ usn: req.params.usn.toUpperCase() });
        if (!student) return res.status(404).json({ error: 'Student not found' });

        const applications = await Application.find({ studentId: student._id });
        res.json(applications);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch applications' });
    }
});

app.get('/api/stats', async (req, res) => {
    try {
        const totalStudents = await Student.countDocuments();
        const activeJobs = await Job.countDocuments();
        const totalApplications = await Application.countDocuments();
        res.json({ totalStudents, activeJobs, totalApplications });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch global analytics' });
    }
});

app.get('/', (req, res) => {
    res.send('Smart Campus Recruitment API');
});

io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);
    socket.on('disconnect', () => {
        console.log(`Socket disconnected: ${socket.id}`);
    });
});



// 2. LOGIN ROUTE
app.post('/login', async (req, res) => {
    try {
        const { usn, password } = req.body;

        const student = await Student.findOne({
            usn: usn.toUpperCase()
        });
        console.log("WHAT MONGOOSE FOUND:", student);

        if (!student) {
            return res.status(400).json({
                message: 'Invalid credentials'
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            student.password
        );

        if (!isMatch) {
            return res.status(400).json({
                message: 'Invalid credentials'
            });
        }

        const token = jwt.sign(
            {
                usn: student.usn,
                id: student._id
            },
            process.env.JWT_SECRET || "campus_recruitment_fallback_secret_123",
            { expiresIn: '1h' }
        );

        res.json({
            token,
            message: 'Login successful'
        });

    } catch (error) {
        console.log("LOGIN CRASH:", error);
        res.status(500).json({
            message: 'Server error'
        });
    }
});
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
