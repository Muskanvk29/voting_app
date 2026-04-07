const express = require('express');
const router = express.Router();
const User =require('../models/user');
const { jwtAuthMiddleware, generateToken } = require('../jwt');
const Candidate = require('../models/candidate');

const checkAdminRole = async (userID) => {
  try {
    const user = await User.findById(userID);
    return user.role === 'admin';
  } catch (err) {
    return false;
  }
};


//post Route to add a candidate
router.post('/', jwtAuthMiddleware, async (req, res) => {
  try {
    if(!(await checkAdminRole(req.user.id))) {
      return res.status(403).json({ message: 'user does not have admin role' });
    }

    const data = req.body; // Assuming the request body contains the candidate details

    // Create a new candidate document and save it to the database
    const newCandidate = new Candidate(data);

    // Save the candidate to the database
    const response = await newCandidate.save();
    console.log('Candidate saved successfully');
    res.status(200).json({response:response});
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: 'Internal server error' }); 
  }
});




// PUT Route to update candidate details
router.put('//:candidateId', jwtAuthMiddleware, async (req, res) => {
  try {
     if(!checkAdminRole(req.user.id)) {
      return res.status(404).json({ message: 'user has not admin role' });
    }
     const candidateId = req.params.candidateId;//extract the iod from the URL parameters
    const updatecandidateData = req.body;// updated data from the candidate

    const response = await Candidate.findByIdAndUpdate(
      candidateId,
      updatecandidateData,
      {
        new: true,
        runValidators: true
      }
    );

    if (!response) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    console.log(' Candidate data updated');
    res.status(200).json(response);

  } catch (err) {
    console.log(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.delete('/:candidateId', jwtAuthMiddleware, async (req, res) => {
  try {
     if(!(await checkAdminRole(req.user.id))) { return res.status(403).json({ message: 'user does not have admin role' });
    }
     const candidateId = req.params.candidateId;//extract the iod from the URL parameters
   

    const response = await Candidate.findByIdAndDelete(candidateId);

    if (!response) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    console.log(' Candidate data deleted');
    res.status(200).json(response);
    } catch (err) {
    console.log(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// lets start voting
router.put('/vote/:candidateId', jwtAuthMiddleware, async (req, res) => {
  try {
   const candidateId = req.params.candidateId;
    const userId = req.user.id;
    
    // Find the candidate
    const candidate = await Candidate.findById(candidateId);
    if (!candidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    // Find the user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Already Voted
    if (user.isVoted) {
      return res.status(400).json({ error: 'User has already voted' });
    }

    // Admin users cannot vote
    if(user.role === 'admin') {
      return res.status(403).json({ error: 'Admin users cannot vote' });
    }


    // Stored who voted
    candidate.votes.push({ user: userId });

    // Increment the vote count for the candidate
    candidate.voteCount++;
    await candidate.save();

    // Mark the user as having voted
    user.isVoted = true;
    await user.save();

    res.status(200).json({ message: 'Vote cast successfully', voteCount: candidate.voteCount });

    }catch (err) {
      console.log(err);
      res.status(500).json({ error: 'Internal server error' });
    }
});

// vote count
router.get('/vote/count', async (req, res) => {
try {
// Found all candidates and sort them by vote count in descending order
const candidate = await Candidate.find().sort({ voteCount: 'desc' });

// Map the candidates to include only the name and vote count
const voteRecord = candidate.map(c => ({
  party: c.party,
  count: c.voteCount
}));

res.status(200).json(voteRecord);

} catch (err) {
  console.log(err);
  res.status(500).json({ error: 'Internal server error' });
}
});

module.exports = router;