const PersonalRecord = require('../models/PersonalRecord');
const { detectRecords } = require('./stats.service');

async function applyPersonalRecords(userId, sessionId, exercises) {
  const keys = exercises.map((ex) => ex.name.trim().toLowerCase());
  const stored = await PersonalRecord.find({ userId, exerciseKey: { $in: keys } }).lean();
  const existing = new Map(stored.map((record) => [record.exerciseKey, record]));

  const { updates, newRecords, flaggedSets } = detectRecords(existing, exercises);

  for (const { exerciseIndex, setIndex } of flaggedSets) exercises[exerciseIndex].sets[setIndex].isPR = true;

  for (const record of updates.values()) {
    const { _id, createdAt, updatedAt, userId: _u, ...fields } = record;
    await PersonalRecord.updateOne(
      { userId, exerciseKey: record.exerciseKey },
      { $set: { ...fields, achievedAt: new Date(), sessionId } },
      { upsert: true }
    );
  }
  return newRecords;
}

module.exports = { applyPersonalRecords };
