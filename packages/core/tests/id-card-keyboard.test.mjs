import { test } from 'node:test'
import assert from 'node:assert/strict'
import { applyIdCardKey, applyNumberKey } from '../dist/index.js'
const prefix = '01234567890123456'
for (const [name, value, key, expected] of [
 ['空值零', '', '0', '0'], ['前导零', '0', '1', '01'],
 ['空值X忽略', '', 'X', ''], ['第17位X忽略', prefix.slice(0,16), 'X', prefix.slice(0,16)],
 ['第18位X', prefix, 'X', prefix+'X'], ['第18位数字', prefix, '7', prefix+'7'],
 ['超长数字忽略', prefix+'7', '1', prefix+'7'], ['已有X再追加忽略', prefix+'X', '1', prefix+'X'],
 ['超长X忽略', prefix+'7', 'X', prefix+'7'], ['删除X', prefix+'X', 'delete', prefix],
 ['删除数字', '01', 'delete', '0'], ['空值删除', '', 'delete', ''],
 ['小数点忽略', '01', '.', '01'], ['负号忽略', '01', '-', '01'],
 ['非法键忽略', '01', 'a', '01'], ['非法外部值不追加', '1X', '2', '1X'],
 ['非法外部值可修正', '1X', 'delete', '1'],
]) test(name, () => assert.equal(applyIdCardKey(value,key),expected))
test('数字模式拒绝X', () => assert.equal(applyNumberKey('123','X'), '123'))
