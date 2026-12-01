import test from 'node:test';
import assert from 'node:assert/strict';
import { creditedInterval, splitStudyDays, retentionStart, studyCategory, validStudyPath } from '../lib/study-time';
const now = Date.parse('2026-12-01T10:00:00Z');
test('credits active time but caps forged, stale and future reports', () => {
 assert.equal(creditedInterval(now-30000,now,30,null,now)?.seconds,30);
 assert.equal(creditedInterval(now-30000,now,300,null,now),null);
 assert.equal(creditedInterval(now-100000,now-70000,30,null,now),null);
 assert.equal(creditedInterval(now,now+6000,6,null,now),null);
 assert.equal(creditedInterval(now-30000,now,8,null,now)?.seconds,8);
});
test('duplicate and overlapping tabs cannot double count', () => {
 assert.equal(creditedInterval(now-30000,now,30,now,now)?.seconds,0);
 assert.equal(creditedInterval(now-30000,now,30,now-10000,now)?.seconds,10);
 assert.equal(creditedInterval(now-30000,now,30,now+1000,now)?.seconds,0);
});
test('Turkey midnight splits credits across the correct days', () => {
 const rows=splitStudyDays(Date.parse('2026-12-01T20:59:50Z'),Date.parse('2026-12-01T21:00:20Z'));
 assert.deepEqual(rows.map(r=>[r.day.toISOString().slice(0,10),r.seconds]),[['2026-12-01',10],['2026-12-02',20]]);
});
test('two calendar years retention handles leap dates',()=>{
 assert.equal(retentionStart(new Date('2028-02-29T10:00:00Z')).toISOString(),'2026-02-28T00:00:00.000Z');
 assert.equal(retentionStart(new Date('2026-12-01T22:00:00Z')).toISOString(),'2024-12-02T00:00:00.000Z');
});
test('only actual study routes are accepted',()=>{
 assert.equal(studyCategory('/dashboard'),null);
 assert.equal(studyCategory('/dashboard/kelime-motoru'),null);
 assert.equal(studyCategory('/dashboard/kelime-motoru/a1/1'),'VOCABULARY');
 assert.equal(studyCategory('/cambridge/testler/starters-1'),'PRACTICE');
 assert.equal(validStudyPath('/admin/students','MATERIAL'),false);
 assert.equal(validStudyPath('/dashboard/konu-anlatimi','MATERIAL'),true);
});
