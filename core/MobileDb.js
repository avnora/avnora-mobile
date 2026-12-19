/**
 * AvnoraMobile Core - Offline-First Local Database (mirrors AvnoraPHP QueryBuilder API)
 */
class MobileTableQuery {
  constructor(rows, commitFn) {
    this._rows = rows;
    this._commit = commitFn;
    this._filters = [];
    this._order = null;
    this._limit = 0;
  }

  where(field, value, op = '=') {
    this._filters.push({ field, value, op });
    return this;
  }

  orderBy(field, dir = 'ASC') {
    this._order = { field, dir: dir.toUpperCase() === 'DESC' ? -1 : 1 };
    return this;
  }

  limit(n) {
    this._limit = Math.max(0, n);
    return this;
  }

  _match(row) {
    return this._filters.every(({ field, value, op }) => {
      const v = row[field];
      if (op === '=') return v === value;
      if (op === '!=') return v !== value;
      if (op === '>') return v > value;
      if (op === '<') return v < value;
      if (op === '>=') return v >= value;
      if (op === '<=') return v <= value;
      return false;
    });
  }

  get() {
    let res = this._rows.filter((r) => this._match(r)).map((r) => ({ ...r }));
    if (this._order) {
      const { field, dir } = this._order;
      res.sort((a, b) => (a[field] > b[field] ? dir : a[field] < b[field] ? -dir : 0));
    }
    if (this._limit > 0) res = res.slice(0, this._limit);
    return res;
  }

  first() {
    return this.limit(1).get()[0] || null;
  }

  count() {
    return this.get().length;
  }

  insert(record) {
    const nextId = this._rows.reduce((m, r) => Math.max(m, Number(r.id) || 0), 0) + 1;
    const item = { id: nextId, ...record };
    this._rows.push(item);
    this._commit();
    return item;
  }

  update(patch) {
    let updated = 0;
    for (const row of this._rows) {
      if (this._match(row)) {
        Object.assign(row, patch);
        updated++;
      }
    }
    this._commit();
    return updated;
  }

  delete() {
    const kept = [];
    let removed = 0;
    for (const row of this._rows) {
      if (this._match(row)) removed++;
      else kept.push(row);
    }
    this._rows.length = 0;
    this._rows.push(...kept);
    this._commit();
    return removed;
  }
}

export const MobileDb = {
  _tables: new Map(),
  table(name) {
    if (!this._tables.has(name)) this._tables.set(name, []);
    return new MobileTableQuery(this._tables.get(name), () => {});
  },
  clear() {
    this._tables.clear();
  },
};
