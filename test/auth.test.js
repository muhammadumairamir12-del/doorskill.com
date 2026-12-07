import test from 'node:test';
import assert from 'node:assert/strict';
import {
  friendlyAuthError,
  isValidEmail,
  checkPassword,
  getSafeRedirect,
  basePath,
  dashboardPath,
  clearSession,
  writeSession,
  finalizeAuthWithDeps
} from '../assets/auth-core.js';

function makeStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: k => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: k => map.delete(k),
    dump: () => Object.fromEntries(map.entries())
  };
}

test('isValidEmail validates standard email addresses and rejects malformed ones', () => {
  assert.equal(isValidEmail('learner@doorskill.com'), true);
  assert.equal(isValidEmail('  user+tag@sub.domain.org  '), true);
  assert.equal(isValidEmail(''), false);
  assert.equal(isValidEmail('not-an-email'), false);
  assert.equal(isValidEmail('a@b.c'), false);
});

test('checkPassword enforces length, lowercase, uppercase, and digit rules', () => {
  assert.equal(checkPassword('short1A'), 'Password must be at least 8 characters.');
  assert.equal(checkPassword('ALLUPPER123'), 'Password must include a lowercase letter.');
  assert.equal(checkPassword('alllower123'), 'Password must include an uppercase letter.');
  assert.equal(checkPassword('NoNumbersHere'), 'Password must include a number.');
  assert.equal(checkPassword('ValidPass1'), '');
});

test('friendlyAuthError maps login and forgot-password Firebase error codes cleanly', () => {
  assert.equal(
    friendlyAuthError({ code: 'auth/invalid-credential' }),
    'Incorrect email or password. Please try again.'
  );
  assert.equal(
    friendlyAuthError({ code: 'auth/user-not-found' }),
    'No DoorSkill account was found for that email.'
  );
  assert.equal(
    friendlyAuthError({ code: 'auth/too-many-requests' }),
    'Too many attempts. Please wait a few minutes and try again.'
  );
  assert.equal(
    friendlyAuthError({ code: 'auth/unknown-future-code' }),
    'Sign-in failed. Please try again.'
  );
  assert.equal(friendlyAuthError(null), 'Something went wrong. Please try again.');
});

test('getSafeRedirect allows same-origin paths and blocks open redirects', () => {
  const sameOrigin = {
    href: 'https://doorskill.com/auth/login.html?redirect=%2Fpages%2Fexplore.html%3Fcat%3Dtech',
    origin: 'https://doorskill.com',
    search: '?redirect=%2Fpages%2Fexplore.html%3Fcat%3Dtech'
  };
  assert.equal(getSafeRedirect(sameOrigin), '/pages/explore.html?cat=tech');

  const external = {
    href: 'https://doorskill.com/auth/login.html?next=https://evil.example/phish',
    origin: 'https://doorskill.com',
    search: '?next=https://evil.example/phish'
  };
  assert.equal(getSafeRedirect(external), '');

  const jsProto = {
    href: 'https://doorskill.com/auth/login.html?redirect=javascript:alert(1)',
    origin: 'https://doorskill.com',
    search: '?redirect=javascript:alert(1)'
  };
  assert.equal(getSafeRedirect(jsProto), '');
});

test('basePath and dashboardPath resolve correctly from auth, dashboard, pages, and root', () => {
  assert.equal(basePath('/auth/login.html'), '../');
  assert.equal(basePath('/dashboard/student.html'), '../');
  assert.equal(basePath('/pages/explore.html'), '../');
  assert.equal(basePath('/index.html'), '');

  assert.equal(dashboardPath('student', '/auth/login.html'), '../dashboard/student.html');
  assert.equal(dashboardPath('teacher', '/auth/login.html'), '../dashboard/teacher.html');
  assert.equal(dashboardPath('admin', '/auth/login.html'), '../admin.html');
  assert.equal(dashboardPath('student', '/index.html'), 'dashboard/student.html');
});

test('finalizeAuthWithDeps writes session and creates student record for active student', async () => {
  const storage = makeStorage();
  let studentRecordCreated = false;

  const result = await finalizeAuthWithDeps(
    { uid: 'u1', email: 's@doorskill.com', displayName: 'Student One', photoURL: '' },
    {},
    {
      ensureUserProfile: async () => ({ fullName: 'Student One', email: 's@doorskill.com', accountStatus: 'active' }),
      readRole: async () => ({ role: 'student', teacherStatus: null }),
      ensureStudentRecord: async () => { studentRecordCreated = true; },
      storage,
      loc: { href: 'https://doorskill.com/auth/login.html', origin: 'https://doorskill.com', pathname: '/auth/login.html', search: '' }
    }
  );

  assert.equal(result.role, 'student');
  assert.equal(result.target, '../dashboard/student.html');
  assert.equal(studentRecordCreated, true);
  assert.equal(storage.getItem('ds_uid'), 'u1');
  assert.equal(storage.getItem('ds_role'), 'student');
});

test('finalizeAuthWithDeps blocks banned teacher AND banned/disabled student accounts', async () => {
  for (const scenario of [
    { role: 'teacher', teacherStatus: 'banned', accountStatus: 'active' },
    { role: 'student', teacherStatus: null, accountStatus: 'banned' },
    { role: 'student', teacherStatus: null, accountStatus: 'disabled' }
  ]) {
    const storage = makeStorage({ ds_uid: 'stale', ds_role: 'student' });
    let signedOut = false;

    await assert.rejects(
      () => finalizeAuthWithDeps(
        { uid: 'u-banned', email: 'banned@doorskill.com' },
        {},
        {
          ensureUserProfile: async () => ({ fullName: 'Banned', email: 'banned@doorskill.com', accountStatus: scenario.accountStatus }),
          readRole: async () => ({ role: scenario.role, teacherStatus: scenario.teacherStatus }),
          signOutFn: async () => { signedOut = true; },
          storage,
          loc: { href: 'https://doorskill.com/auth/login.html', origin: 'https://doorskill.com', pathname: '/auth/login.html', search: '' }
        }
      ),
      err => err.code === 'doorskill/account-banned'
    );

    assert.equal(signedOut, true);
    assert.equal(storage.getItem('ds_uid'), null);
  }
});

test('writeSession and clearSession manage ds_* keys cleanly', () => {
  const storage = makeStorage();
  writeSession({ uid: 't1', email: 't@ds.com' }, { fullName: 'Teacher' }, 'teacher', 'approved', storage);
  assert.equal(storage.getItem('ds_status'), 'approved');
  clearSession(storage);
  assert.deepEqual(storage.dump(), {});
});
