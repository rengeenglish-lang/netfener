import test from 'node:test';
import assert from 'node:assert/strict';
import { canReadChat, conversationKey } from '../lib/chat';
test('peer conversations are private even from ordinary admin inbox',()=>{
 const thread={studentId:'a',recipientId:'b'};
 assert(canReadChat({id:'a',role:'STUDENT'},thread)); assert(canReadChat({id:'b',role:'STUDENT'},thread));
 assert(!canReadChat({id:'c',role:'STUDENT'},thread)); assert(!canReadChat({id:'admin',role:'ADMIN'},thread));
});
test('support conversation belongs to its student and administrators',()=>{
 const thread={studentId:'a',recipientId:null};
 assert(canReadChat({id:'a',role:'STUDENT'},thread)); assert(canReadChat({id:'admin',role:'SUPER_ADMIN'},thread));
 assert(!canReadChat({id:'b',role:'STUDENT'},thread)); assert(!canReadChat({id:'teacher',role:'TEACHER'},thread));
});
test('same pair gets one conversation regardless of who initiates',()=>{
 assert.equal(conversationKey('a','b'),conversationKey('b','a'));
 assert.notEqual(conversationKey('a',null),conversationKey('b',null));
 assert.notEqual(conversationKey('a','b'),conversationKey('a',null));
});
