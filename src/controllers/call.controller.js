const Call = require('../models/Call');
const User = require('../models/User');

// Initiate call
exports.initiateCall = async (req, res) => {
  try {
    const { receiverId, callType = 'voice', sdpOffer } = req.body;
    
    // Create call record
    const call = await Call.create({
      callerId: req.userId,
      receiverId,
      callType,
      status: 'initiated',
      sdpOffer,
      startedAt: new Date()
    });
    
    // Emit socket event to receiver
    if (req.io) {
      const caller = await User.findByPk(req.userId);
      req.io.to(`user_${receiverId}`).emit('incoming_call', {
        callId: call.id,
        caller: caller.getSafeUser(),
        callType,
        sdpOffer
      });
    }
    
    res.json({
      success: true,
      message: 'Call initiated',
      callId: call.id
    });
    
  } catch (error) {
    console.error('Initiate call error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Answer call
exports.answerCall = async (req, res) => {
  try {
    const { callId, sdpAnswer } = req.body;
    
    const call = await Call.findByPk(callId);
    if (!call) {
      return res.status(404).json({
        success: false,
        message: 'Call not found'
      });
    }
    
    // Update call status
    call.status = 'answered';
    call.sdpAnswer = sdpAnswer;
    await call.save();
    
    // Emit socket event to caller
    if (req.io) {
      req.io.to(`user_${call.callerId}`).emit('call_answered', {
        callId: call.id,
        sdpAnswer
      });
    }
    
    res.json({
      success: true,
      message: 'Call answered'
    });
    
  } catch (error) {
    console.error('Answer call error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// End call
exports.endCall = async (req, res) => {
  try {
    const { callId } = req.body;
    
    const call = await Call.findByPk(callId);
    if (!call) {
      return res.status(404).json({
        success: false,
        message: 'Call not found'
      });
    }
    
    // Calculate duration
    const endedAt = new Date();
    const duration = Math.floor((endedAt - call.startedAt) / 1000);
    
    // Update call
    call.status = 'ended';
    call.duration = duration;
    call.endedAt = endedAt;
    await call.save();
    
    // Emit socket event to both parties
    if (req.io) {
      req.io.to(`user_${call.callerId}`).emit('call_ended', { callId: call.id });
      req.io.to(`user_${call.receiverId}`).emit('call_ended', { callId: call.id });
    }
    
    res.json({
      success: true,
      message: 'Call ended',
      duration
    });
    
  } catch (error) {
    console.error('End call error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Get call history
exports.getCallHistory = async (req, res) => {
  try {
    const calls = await Call.findAll({
      where: {
        [Op.or]: [
          { callerId: req.userId },
          { receiverId: req.userId }
        ]
      },
      include: [
        {
          model: User,
          as: 'caller',
          attributes: ['id', 'displayName', 'avatarUrl', 'nyscStateCode']
        },
        {
          model: User,
          as: 'receiver',
          attributes: ['id', 'displayName', 'avatarUrl', 'nyscStateCode']
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: 50
    });
    
    // Format response
    const formattedCalls = calls.map(call => ({
      id: call.id,
      type: call.callerId === req.userId ? 'outgoing' : 'incoming',
      callType: call.callType,
      status: call.status,
      duration: call.duration,
      timestamp: call.createdAt,
      contact: call.callerId === req.userId 
        ? call.receiver 
        : call.caller,
      isMissed: call.status === 'missed' || call.status === 'rejected'
    }));
    
    res.json({
      success: true,
      calls: formattedCalls
    });
    
  } catch (error) {
    console.error('Get call history error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};