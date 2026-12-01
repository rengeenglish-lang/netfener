import test from 'node:test';
import assert from 'node:assert/strict';
import { tourExam, tourSteps, tourStorageKey } from '../lib/student-tour';
test('exam page overrides active study goal',()=>assert.equal(tourExam('/exams/ielts/konular',{slug:'yds',name:'YDS'})?.slug,'ielts'));
test('dashboard uses selected exam and unknown exam routes never guess',()=>{assert.equal(tourExam('/dashboard',{slug:'yds',name:'YDS'})?.slug,'yds');assert.equal(tourExam('/exams/unknown',null),null)});
test('exam-specific steps point to that exam only',()=>{for(const slug of ['yds','ielts','toefl','pte','yokdil-saglik-bilimleri']){const steps=tourSteps({slug,name:slug},true);assert.equal(steps.length,4);assert(steps.every(s=>s.href.startsWith(`/exams/${slug}`)));}});
test('general tour includes real vocabulary and study history destinations',()=>{const steps=tourSteps(null);assert(steps.some(s=>s.href==='/dashboard/kelime-motoru'));assert(steps.some(s=>s.href==='/dashboard/calisma-suresi'));});
test('dismissal keys isolate accounts and exam contexts',()=>{assert.notEqual(tourStorageKey('a','yds'),tourStorageKey('b','yds'));assert.notEqual(tourStorageKey('a','yds'),tourStorageKey('a','ielts'));});
