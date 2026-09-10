import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema({
  action: {
    type: String,
    required: true,
    enum: ['CREATE_FLAG', 'UPDATE_FLAG', 'DELETE_FLAG', 'TOGGLE_FLAG']
  },
  flagId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Flag',
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  changes: {
    type: Object,
    default: {}
  },
  ipAddress: String
}, { timestamps: true });

export default mongoose.model('AuditLog', auditLogSchema);
