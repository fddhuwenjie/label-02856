const BaseModel = require('./BaseModel');
const bcrypt = require('bcryptjs');

class User extends BaseModel {
  static tableName = 'users';
  static fillable = ['username', 'password', 'role'];

  static findByUsername(username) {
    return this.findOne({ username });
  }

  static create(data) {
    if (data.password) {
      data.password = bcrypt.hashSync(data.password, 12);
    }
    return super.create(data);
  }

  static verifyPassword(user, password) {
    return bcrypt.compareSync(password, user.password);
  }

  static toJSON(user) {
    if (!user) return null;
    const { password, ...rest } = user;
    return rest;
  }

  static findAllSafe(options = {}) {
    const users = this.findAll(options);
    return users.map(u => this.toJSON(u));
  }
}

module.exports = User;
