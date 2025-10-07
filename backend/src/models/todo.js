const mongoose = require('mongoose');

const TodoSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title là bắt buộc'],
    trim: true,
    maxlength: [200, 'Title không được quá 200 ký tự']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [1000, 'Description không được quá 1000 ký tự']
  },
  status: { 
    type: String, 
    enum: ["pending", "in-progress", "completed"], 
    default: "pending" 
  },
  dueDate: Date,
  priority: { 
    type: String, 
    enum: ["low", "medium", "high"], 
    default: "medium" 
  },
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: [true, 'UserId là bắt buộc']
  }
}, {
  timestamps: true
});

const Todo = mongoose.model('Todo', TodoSchema);
module.exports = Todo;