'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {selfTest}=require('../content_factory');
test('content factory: evidence gates, freeze, deduplication, similarity and invalid input',()=>assert.equal(selfTest(),15));
