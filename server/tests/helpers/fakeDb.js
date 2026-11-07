ire('mongoose');
const siftModule = require('sift');
const sift = siftModule.default || siftModule;

const stores = new Map();
const store = (Model) => { if (!stores.has(Model.modelName)) stores.set(Model.modelName, new Map()); return stores.get(Model.modelName); };

const UNIQUE = { User: [['email'], ['username']], MealLog: [['userId', 'date']], PersonalRecord: [['userId', 'exerciseKey']] };

function norm(value) {
  if (value instanceof mongoose.Types.ObjectId) return String(value);
  if (value instanceof Date || value instanceof RegExp || value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(norm);
  const out = {};
  for (const [k, v] of Object.entries(value)) out[k] = norm(v);
  return out;
}

function clone(value) {
  if (value instanceof mongoose.Types.ObjectId) return new mongoose.Types.ObjectId(String(value));
  if (value instanceof Date) return new Date(value.getTime());
  if (Array.isArray(value)) return value.map(clone);
  if (value && typeof value === 'object' && !(value instanceof RegExp)) return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, clone(v)]));
  return value;
}
const plainOf = (doc) => doc.toObject({ depopulate: true, virtuals: false });
const matches = (Model, filter) => [...store(Model).values()].filter((plain) => sift(norm(filter || {}))(norm(plain)));

function sortRows(rows, spec) {
  if (!spec) return rows;
  const entries = Object.entries(spec);
  const get = (o, p) => p.split('.').reduce((v, k) => (v == null ? v : v[k]), o);
  return rows.sort((a, b) => {
    for (const [field, dir] of entries) {
      const x = get(a, field); const y = get(b, field);
      if (x == null && y == null) continue;
      if (x == null) return -dir; if (y == null) return dir;
      if (x < y) return -dir; if (x > y) return dir;
    }
    return 0;
  });
}

function setPath(obj, path, value) {
  const keys = path.split('.');
  let cur = obj;
  keys.slice(0, -1).forEach((k) => { if (cur[k] == null) cur[k] = {}; cur = cur[k]; });
  cur[keys[keys.length - 1]] = value;
}

function applyUpdate(plain, update) {
  const hasOps = Object.keys(update).some((k) => k.startsWith('$'));
  if (!hasOps) { Object.assign(plain, update); return plain; }
  for (const [path, value] of Object.entries(update.$set || {})) setPath(plain, path, value);
  for (const [path, value] of Object.entries(update.$inc || {})) setPath(plain, path, (plain[path] || 0) + value);
  return plain;
}

function checkUnique(Model, plain) {
  for (const keys of UNIQUE[Model.modelName] || []) {
    const clash = [...store(Model).values()].find((other) => String(other._id) !== String(plain._id) && keys.every((k) => String(other[k]) === String(plain[k])));
    if (clash) { const err = new Error('E11000 duplicate key'); err.code = 11000; err.keyPattern = Object.fromEntries(keys.map((k) => [k, 1])); throw err; }
  }
}

class FakeQuery {
  constructor(Model, filter, one) { this.Model = Model; this.filter = filter; this.one = one; this.sortSpec = null; this.skipN = 0; this.limitN = Infinity; this.isLean = false; }
  sort(spec) { this.sortSpec = spec; return this; }
  skip(n) { this.skipN = n; return this; }
  limit(n) { this.limitN = n; return this; }
  select() { return this; }
  populate() { return this; }
  lean() { this.isLean = true; return this; }
  async exec() {
    let rows = sortRows(matches(this.Model, this.filter), this.sortSpec).slice(this.skipN, this.skipN + this.limitN);
    const out = rows.map((plain) => (this.isLean ? clone(plain) : this.Model.hydrate(clone(plain))));
    return this.one ? out[0] || null : out;
  }
  then(resolve, reject) { return this.exec().then(resolve, reject); }
}

const thenable = (fn) => ({ then: (resolve, reject) => fn().then(resolve, reject), exec: fn, select() { return this; } });

function install(Model) {
  Model.find = (filter) => new FakeQuery(Model, filter, false);
  Model.findOne = (filter) => new FakeQuery(Model, filter, true);
  Model.findById = (id) => new FakeQuery(Model, { _id: id }, true);
  Model.countDocuments = (filter) => thenable(async () => matches(Model, filter).length);
  Model.exists = (filter) => thenable(async () => { const m = matches(Model, filter)[0]; return m ? { _id: m._id } : null; });
  Model.distinct = (field, filter) => thenable(async () => [...new Set(matches(Model, filter).map((p) => p[field]))]);
  Model.aggregate = () => thenable(async () => []);
  Model.deleteOne = (filter) => thenable(async () => { const m = matches(Model, filter)[0]; if (m) store(Model).delete(String(m._id)); return { deletedCount: m ? 1 : 0 }; });
  Model.deleteMany = (filter) => thenable(async () => { const ms = matches(Model, filter); ms.forEach((m) => store(Model).delete(String(m._id))); return { deletedCount: ms.length }; });
  Model.updateMany = (filter, update) => thenable(async () => { const ms = matches(Model, filter); ms.forEach((m) => applyUpdate(m, update)); return { modifiedCount: ms.length }; });
  Model.updateOne = (filter, update, opts = {}) => thenable(async () => {
    const m = matches(Model, filter)[0];
    if (m) { applyUpdate(m, update); return { modifiedCount: 1 }; }
    if (opts.upsert) {
      const base = Object.fromEntries(Object.entries(filter).filter(([, v]) => typeof v !== 'object' || v instanceof mongoose.Types.ObjectId));
      const doc = new Model({ ...base, ...(update.$set || {}) });
      await doc.save();
      return { upsertedCount: 1 };
    }
    return { modifiedCount: 0 };
  });
  const findAndUpdate = (filter, update, opts = {}) => thenable(async () => {
    const m = matches(Model, filter)[0];
    if (!m) return null;
    const before = clone(m);
    applyUpdate(m, update);
    return Model.hydrate(clone(opts.returnDocument === 'after' || opts.new ? m : before));
  });
  Model.findOneAndUpdate = findAndUpdate;
  Model.findByIdAndUpdate = (id, update, opts) => findAndUpdate({ _id: id }, update, opts);
  Model.findOneAndDelete = (filter) => thenable(async () => { const m = matches(Model, filter)[0]; if (!m) return null; store(Model).delete(String(m._id)); return Model.hydrate(clone(m)); });
  Model.create = async function create(data) {
    const list = Array.isArray(data) ? data : [data];
    const out = [];
    for (const item of list) { const doc = new Model(item); await doc.save(); out.push(doc); }
    return Array.isArray(data) ? out : out[0];
  };
  Model.insertMany = async (docs) => Model.create(docs);
}

function installFakeDb() {
  mongoose.Model.prototype.save = async function save() {
    await this.validate();
    const plain = plainOf(this);
    checkUnique(this.constructor, plain);
    store(this.constructor).set(String(this._id), plain);
    this.isNew = false;
    return this;
  };
  for (const name of mongoose.modelNames()) install(mongoose.model(name));
}

const resetDb = () => stores.clear();
const rawStore = (Model) => [...store(Model).values()];

module.exports = { installFakeDb, resetDb, rawStore };
