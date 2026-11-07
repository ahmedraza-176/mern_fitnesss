process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-test-secret';
process.env.CLIENT_URL = 'http://localhost:5173';

const fs = require('fs');
const path = require('path');
const { installFakeDb } = require('./fakeDb');

const modelsDir = path.join(__dirname, '../../src/models');
fs.readdirSync(modelsDir).forEach((file) => require(path.join(modelsDir, file)));
installFakeDb();

const app = require('../../src/app');
const request = require('supertest');

module.exports = { app, request };
