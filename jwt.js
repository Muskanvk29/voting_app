const jwt = require('jsonwebtoken');

const jwtAuthMiddleware = (req, res, next) => {
  try {

  // Check if the Authorization header is present
  const authorization = req.headers.authorization;
  if (!authorization) {
    return res.status(401).json({ error: 'Token not found' });
  }


  // Extract the jwt token from the request header
  const token = req.headers.authorization.split(' ')[1]; // Assuming the token is sent in the format "Bearer <token>

  if (!token) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  
    // verify the jwt token
    const decoded = jwt.verify(token, process.env.JWT_SECRET); // JWT_SECRET should be defined in your .env file

    // Attach user informatiion to the request object for use in subsequent middleware or route handlers
    req.user = decoded; // decoded will contain the payload of the token, which typically includes user information

    next(); // pass control to the next middleware function
  } catch (err) {
    console.log(err);
    return res.status(401).json({ error: 'Invalid token' });
  }
  };


  // function to generate a jwt token for a user (this can be used in your login route)
const generateToken = (user) => {
  //generatte a new jwt token with the user information as the payload
  return jwt.sign({ id: user._id, username: user.username }, 
    process.env.JWT_SECRET,
    {expiresIn: '1h'} // JWT_SECRET should be defined in your .env file
  );
};
module.exports = {jwtAuthMiddleware, generateToken};