const User = require('./User');
const Angkatan = require('./Angkatan');
const Template = require('./Template');
const Assignment = require('./Assignment');
const Paper = require('./Paper');
const Comment = require('./Comment');
const Grade = require('./Grade');

// ==================== RELATIONSHIPS ====================

// User - Angkatan
User.belongsTo(Angkatan, { foreignKey: 'angkatanId', as: 'angkatan' });
Angkatan.hasMany(User, { foreignKey: 'angkatanId', as: 'users' });

// User - Pembimbing (self-referencing)
User.belongsTo(User, { foreignKey: 'pembimbingId', as: 'pembimbing' });
User.hasMany(User, { foreignKey: 'pembimbingId', as: 'siswaBimbingan' });

// Template - User (creator)
Template.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });
User.hasMany(Template, { foreignKey: 'createdBy', as: 'templates' });

// Template - Angkatan
Template.belongsTo(Angkatan, { foreignKey: 'angkatanId', as: 'angkatan' });
Angkatan.hasMany(Template, { foreignKey: 'angkatanId', as: 'templates' });

// Assignment - Template
Assignment.belongsTo(Template, { foreignKey: 'templateId', as: 'template' });
Template.hasMany(Assignment, { foreignKey: 'templateId', as: 'assignments' });

// Assignment - Angkatan
Assignment.belongsTo(Angkatan, { foreignKey: 'angkatanId', as: 'angkatan' });
Angkatan.hasMany(Assignment, { foreignKey: 'angkatanId', as: 'assignments' });

// Assignment - User (creator)
Assignment.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });
User.hasMany(Assignment, { foreignKey: 'createdBy', as: 'createdAssignments' });

// Paper - Assignment
Paper.belongsTo(Assignment, { foreignKey: 'assignmentId', as: 'assignment' });
Assignment.hasMany(Paper, { foreignKey: 'assignmentId', as: 'papers' });

// Paper - User (siswa)
Paper.belongsTo(User, { foreignKey: 'siswaId', as: 'siswa' });
User.hasMany(Paper, { foreignKey: 'siswaId', as: 'papers' });

// Comment - Paper
Comment.belongsTo(Paper, { foreignKey: 'paperId', as: 'paper' });
Paper.hasMany(Comment, { foreignKey: 'paperId', as: 'comments' });

// Comment - User (author)
Comment.belongsTo(User, { foreignKey: 'authorId', as: 'author' });
User.hasMany(Comment, { foreignKey: 'authorId', as: 'comments' });

// Grade - Paper
Grade.belongsTo(Paper, { foreignKey: 'paperId', as: 'paper' });
Paper.hasMany(Grade, { foreignKey: 'paperId', as: 'grades' });

// Grade - User (penguji)
Grade.belongsTo(User, { foreignKey: 'pengujiId', as: 'penguji' });
User.hasMany(Grade, { foreignKey: 'pengujiId', as: 'gradedPapers' });

module.exports = {
  User,
  Angkatan,
  Template,
  Assignment,
  Paper,
  Comment,
  Grade
};
