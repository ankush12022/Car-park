const express = require("express");
const mongoose = require('mongoose');
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Razorpay = require('razorpay');
const crypto = require('crypto');
require("dotenv").config();

const { connection } = require("./CONFIG/db");
const User = require('./MODELS/Usermodel');

const app = express();
app.use(express.json());
app.use(cors());

const saltRounds = 10;
const jwtSecret = process.env.JWT_SECRET;

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_SECRET,
});

//parking ka model
const ParkingRequestSchema = new mongoose.Schema({
    name: String,
    phoneNo: String,
    pincode: String,
    area: String,
    vehicleType: String,
    selectedSlot: String,
    address: String,
    vehicleNumber: String,
    idProofNumber: String,
    duration: Number,
    price: Number,
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected'],
      default: 'pending'
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  });

const ParkingRequest = mongoose.model('ParkingRequest', ParkingRequestSchema);

app.post('/signup', async (req, res) => {
    const { username, email, password, phone, pincode, address, state } = req.body;

    try {
        const existingUser = await User.findOne({ username });
        const existingEmail = await User.findOne({ email });

        if (existingUser || existingEmail) {
            return res.status(409).send({ msg: 'User or Email already exists' });
        }
        
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        await User.create({
            username,
            email,
            password: hashedPassword,
            phone,
            pincode,
            address,
            state
        });

        res.status(201).send({ msg: 'User created' });
    } catch (error) {
        console.error('Error during signup:', error);
        res.status(500).send({ msg: 'Internal Server Error' });
    }
});

app.post('/login', async (req, res) => {
    const { username, password } = req.body;

    try {
        const user = await User.findOne({ username });

        if (user) {
            const match = await bcrypt.compare(password, user.password);
            if (match) {
                const token = jwt.sign({ username }, jwtSecret, { expiresIn: '1h' });
                res.status(200).send({ msg: 'Login successful', token });
            } else {
                res.status(401).send({ msg: 'Incorrect password' });
            }
        } else {
            res.status(404).send({ msg: 'User does not exist' });
        }
    } catch (error) {
        console.error('Error during login:', error);
        res.status(500).send({ msg: 'Internal Server Error' });
    }
});

const authenticateToken = (req, res, next) => {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (token == null) return res.sendStatus(401);

    jwt.verify(token, jwtSecret, (err, user) => {
        if (err) return res.sendStatus(403);
        req.user = user;
        next();
    });
};

app.get('/users', authenticateToken, async (req, res) => {
    try {
        const username = req.user.username;
        const users = await User.find({ username: { $ne: username } });
        res.json({ users });
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).send({ msg: 'Internal Server Error' });
    }
});

app.post('/parking-requests', async (req, res) => {
    try {
      const newRequest = new ParkingRequest(req.body);
      await newRequest.save();
      res.status(201).json({ msg: 'Parking request created successfully', request: newRequest });
    } catch (error) {
      console.error('Error creating parking request:', error);
      res.status(500).json({ msg: 'Internal Server Error' });
    }
  });

app.get('/parking-requests', async (req, res) => {
    try {
      const requests = await ParkingRequest.find();
      res.json(requests);
    } catch (error) {
      console.error('Error fetching parking requests:', error);
      res.status(500).json({ msg: 'Internal Server Error' });
    }
  });

app.put('/parking-requests/:id', async (req, res) => {
    try {
      const { id } = req.params;
      if (!id || !mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ msg: 'Invalid ID provided' });
      }
  
      const updatedRequest = await ParkingRequest.findByIdAndUpdate(id, req.body, { new: true });
      if (!updatedRequest) {
        return res.status(404).json({ msg: 'Parking request not found' });
      }
      res.json(updatedRequest);
    } catch (error) {
      console.error('Error updating parking request:', error);
      res.status(500).json({ msg: 'Internal Server Error' });
    }
  });

app.delete('/parking-requests/:id', async (req, res) => {
    try {
      const { id } = req.params;
      if (!id || !mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ msg: 'Invalid ID provided' });
      }
  
      const deletedRequest = await ParkingRequest.findByIdAndDelete(id);
      if (!deletedRequest) {
        return res.status(404).json({ msg: 'Parking request not found' });
      }
      res.json({ msg: 'Parking request deleted successfully' });
    } catch (error) {
      console.error('Error deleting parking request:', error);
      res.status(500).json({ msg: 'Internal Server Error' });
    }
  });

app.post('/create-order', async (req, res) => {
  try {
    const options = {
      amount: req.body.amount,
      currency: 'INR',
      receipt: crypto.randomBytes(10).toString('hex'),
    };

    const order = await razorpay.orders.create(options);

    res.json(order);
  } catch (error) {
    console.log(error);
    res.status(500).send('Something went wrong');
  }
});

app.post('/payment-verification', (req, res) => {
  const { orderCreationId, razorpayPaymentId, razorpayOrderId, razorpaySignature } = req.body;

  const shasum = crypto.createHmac('sha256', process.env.RAZORPAY_SECRET);
  shasum.update(`${orderCreationId}|${razorpayPaymentId}`);
  const digest = shasum.digest('hex');

  if (digest !== razorpaySignature) {
    return res.status(400).json({ msg: 'Transaction not legit!' });
  }

  res.json({
    msg: 'success',
    orderId: razorpayOrderId,
    paymentId: razorpayPaymentId,
  });
});



app.get("/", (req, res) => {
    res.send("SERVER IS READY");
});

app.listen(process.env.PORT, async () => {
    try {
        await connection;
        console.log("CONNECTED TO DATABASE");
    } catch (err) {
        console.log("ERROR CONNECTING TO DATABASE " + err);
    }
    console.log("SERVER IS RUNNING ON PORT " + process.env.PORT);
});

