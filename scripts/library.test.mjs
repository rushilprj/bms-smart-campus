import test from 'node:test'
import assert from 'node:assert/strict'
import { localDay, lateDays, due, saleTotal } from '../src/lib/libraryDates.ts'

test('IST rolls over exactly at 18:30 UTC',()=>{
  assert.equal(localDay('2026-12-31T18:29:59Z'),'2026-12-31')
  assert.equal(localDay('2026-12-31T18:30:00Z'),'2027-01-01')
})
test('none never incurs overdue days',()=>{
  assert.equal(due(null),'None')
  assert.equal(lateDays({due_date:null,returned_at:null},'2026-12-31'),0)
})
test('due day is included, delay stops on return',()=>{
  const loan={due_date:'2026-12-28',returned_at:null}
  assert.equal(lateDays(loan,'2026-12-28'),0)
  assert.equal(lateDays(loan,'2026-12-31'),3)
  assert.equal(lateDays({...loan,returned_at:'2026-12-28T20:00:00Z'},'2026-12-31'),1)
  assert.equal(lateDays({...loan,returned_at:'2026-12-23T20:00:00Z'},'2026-12-31'),0)
})
test('sale totals retain paise',()=>{
  assert.equal(saleTotal('105.10','3'),315.30)
  assert.equal(saleTotal('0.01','7'),0.07)
})
