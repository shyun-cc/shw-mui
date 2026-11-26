import { test } from 'node:test'
import assert from 'node:assert/strict'
import { normalizePhone } from '../dist/index.js'

for (const [name, raw, expected] of [
  ['半角空格', '138 0013 8000', '13800138000'],
  ['全角空格', '138　0013　8000', '13800138000'],
  ['制表符与换行', '138\t0013\n8000', '13800138000'],
  ['前后空白与NBSP', ' \u00a013800138000\r ', '13800138000'],
  ['规整后截断', '138 0013 8000 123', '13800138000'],
  ['满位空白', '13800138000 ', '13800138000'],
  ['空字符串', '', ''], ['null', null, ''], ['undefined', undefined, ''],
  ['数字', 13800138000, '13800138000'],
  ['保留非空白字符', '+86-138', '+86-138'],
]) test(name, () => assert.equal(normalizePhone(raw), expected))
