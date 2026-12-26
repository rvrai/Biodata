import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createReadOnlyPreviewAuth } from '../src/lib/readOnlyPreviewAuth.mjs';
test('disconnected preview cannot authenticate or fabricate an admin session', async () => {
 const auth = createReadOnlyPreviewAuth();
 const session = await auth.getSession(); assert.equal(session.data.session, null);
 const result = await auth.signInWithPassword({ email: 'test@example.invalid', password: 'synthetic-input' });
 assert.equal(result.data.session, null); assert.equal(result.data.user, null); assert.ok(result.error);
 const event = await new Promise(resolve => auth.onAuthStateChange((type, session) => resolve({type,session})));
 assert.deepEqual(event, { type:'INITIAL_SESSION', session:null });
 assert.equal((await auth.signOut()).error,null);
});
