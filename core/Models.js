export class Model {
  constructor(attrs = {}) { Object.assign(this, attrs); }
  static table() { throw new Error('Model.table() must be implemented.'); }
  static primaryKey() { return 'id'; }
  static fillable = [];
  static query() { throw new Error('Model.store() must be implemented.'); }
  static all() { return this.query().get(); }
  static find(id) { return this.query().where(this.primaryKey(), id).first(); }
  static findOne(where) { const q = this.query(); for (const [k, v] of Object.entries(where || {})) q.where(k, v); return q.first(); }
  static create(data) { return this.query().insert(data); }
  save() { const c = this.constructor; const data = {}; for (const k of c.fillable) if (this[k] !== undefined) data[k] = this[k]; if (!this[c.primaryKey()]) { this[c.primaryKey()] = c.create(data); return this; } c.query().where(c.primaryKey(), this[c.primaryKey()]).update(data); return this; }
  delete() { return this.constructor.query().where(this.constructor.primaryKey(), this[this.constructor.primaryKey()]).delete(); }
}
