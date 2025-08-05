const { DataTypes } = require('sequelize');
const bcrypt = require('bcrypt');
const { sequelize } = require('../../config/db');

const User = sequelize.define('User', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  full_name: { type: DataTypes.TEXT, allowNull: false },
  email: { type: DataTypes.TEXT, allowNull: false, unique: true, validate: { isEmail: true } },
  password: { type: DataTypes.TEXT, allowNull: false },
  phone: { type: DataTypes.TEXT, unique: true },
  date_of_birth: { type: DataTypes.DATE },
  gender: { type: DataTypes.ENUM('MALE', 'FEMALE', 'OTHER') },
  is_verified: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  role: { type: DataTypes.ENUM('USER', 'ADMIN', 'OPERATOR'), allowNull: false, defaultValue: 'USER' },
  last_login: { type: DataTypes.DATE },
  preferences: { type: DataTypes.JSONB, defaultValue: {} },
  refresh_token: { type: DataTypes.TEXT, allowNull: true },
  password_reset_token: { type: DataTypes.TEXT, allowNull: true },
  password_reset_expires: { type: DataTypes.DATE, allowNull: true },
  email_verification_token: { type: DataTypes.TEXT, allowNull: true },

}, {
  tableName: 'users',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  hooks: {
    beforeCreate: async (user) => {
      if (user.password) {
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(user.password, salt);
      }
    },
    beforeUpdate: async(user) => {
        if (user.changed('password')) {
            const salt = await bcrypt.genSalt(10);
            user.password = await bcrypt.hash(user.password, salt);
        }
    }
  },
  defaultScope: {
    attributes: { exclude: ['password'] },
  },
  scopes: {
    withPassword: {
      attributes: { include: ['password'] },
    }
  }
});

User.prototype.isValidPassword = async function(password) {
  return bcrypt.compare(password, this.password);
};

//Add a toJSON instance method to always exclude the password when serializing
User.prototype.toJSON = function() {
  const values = { ...this.get() };
  delete values.password;
  return values;
};

module.exports = User;