require('dotenv').config();
const express = require('express');
const app = express();
const db = require('./db');



const bodyParser = require('body-parser');
app.use(bodyParser.json());
const PORT = process.env.PORT || 3000;


//  USER ROUTES IMPORT + USE 
const userRoutes = require('./routes/userRoutes');
app.use('/user', userRoutes);   //  ADD THIS LINE

const candidateRoutes = require('./routes/candidateRoutes');
app.use('/candidate', candidateRoutes);



app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});