const { badRequest } = require('../utils/httpError');

function validate(schemas) {
  return (req, res, next) => {
    req.valid = {};
    for (const part of ['params', 'query', 'body']) {
      if (!schemas[part]) continue;
      const result = schemas[part].safeParse(req[part] ?? {});
      if (!result.success) {
        const issues = result.error.issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message }));
        const first = issues[0];
        return next(badRequest(first.field ? `${first.field}: ${first.message}` : first.message, issues));
      }
      req.valid[part] = result.data;
      if (part === 'body') req.body = result.data;
    }
    next();
  };
}

module.exports = validate;
