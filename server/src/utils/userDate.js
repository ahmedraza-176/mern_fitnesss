const { dayKey } = require('./dates');

const timeZoneOf = (user) => user?.preferences?.timeZone || 'UTC';

const todayOf = (user) => dayKey(new Date(), timeZoneOf(user));

module.exports = { timeZoneOf, todayOf };
