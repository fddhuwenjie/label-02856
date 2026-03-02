const { v4: uuidv4 } = require('uuid');
const { getOne, getAll, run } = require('../index');

class BaseModel {
  static tableName = '';
  static primaryKey = 'id';
  static fillable = [];

  static findById(id) {
    return getOne(`SELECT * FROM ${this.tableName} WHERE ${this.primaryKey} = ?`, [id]);
  }

  static findOne(conditions = {}) {
    const { where, params } = this.buildWhere(conditions);
    return getOne(`SELECT * FROM ${this.tableName}${where} LIMIT 1`, params);
  }

  static findAll(options = {}) {
    const { conditions = {}, orderBy = 'created_at DESC', limit, offset } = options;
    const { where, params } = this.buildWhere(conditions);
    let sql = `SELECT * FROM ${this.tableName}${where} ORDER BY ${orderBy}`;
    if (limit) {
      sql += ` LIMIT ${limit}`;
      if (offset) sql += ` OFFSET ${offset}`;
    }
    return getAll(sql, params);
  }

  static count(conditions = {}) {
    const { where, params } = this.buildWhere(conditions);
    const result = getOne(`SELECT COUNT(*) as total FROM ${this.tableName}${where}`, params);
    return result?.total || 0;
  }

  static create(data) {
    const id = data.id || uuidv4();
    const fields = this.fillable.filter(f => data[f] !== undefined);
    const columns = ['id', ...fields];
    const placeholders = columns.map(() => '?').join(', ');
    const values = [id, ...fields.map(f => data[f] ?? null)];
    
    run(`INSERT INTO ${this.tableName} (${columns.join(', ')}) VALUES (${placeholders})`, values);
    return this.findById(id);
  }

  static update(id, data) {
    const fields = this.fillable.filter(f => data[f] !== undefined);
    if (!fields.length) return this.findById(id);
    
    const setClause = fields.map(f => `${f} = ?`).join(', ');
    const values = [...fields.map(f => data[f] ?? null), id];
    
    run(`UPDATE ${this.tableName} SET ${setClause} WHERE ${this.primaryKey} = ?`, values);
    return this.findById(id);
  }

  static delete(id) {
    run(`DELETE FROM ${this.tableName} WHERE ${this.primaryKey} = ?`, [id]);
    return true;
  }

  static deleteWhere(conditions) {
    const { where, params } = this.buildWhere(conditions);
    run(`DELETE FROM ${this.tableName}${where}`, params);
    return true;
  }

  static buildWhere(conditions) {
    const keys = Object.keys(conditions);
    if (!keys.length) return { where: '', params: [] };
    
    const clauses = [];
    const params = [];
    
    for (const key of keys) {
      const value = conditions[key];
      if (value === null) {
        clauses.push(`${key} IS NULL`);
      } else if (typeof value === 'object' && value.$like) {
        clauses.push(`${key} LIKE ?`);
        params.push(value.$like);
      } else if (typeof value === 'object' && value.$or) {
        const orClauses = value.$or.map(v => `${key} LIKE ?`);
        clauses.push(`(${orClauses.join(' OR ')})`);
        params.push(...value.$or);
      } else {
        clauses.push(`${key} = ?`);
        params.push(value);
      }
    }
    
    return { where: ` WHERE ${clauses.join(' AND ')}`, params };
  }
}

module.exports = BaseModel;
