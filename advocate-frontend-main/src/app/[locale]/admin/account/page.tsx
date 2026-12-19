'use client';

import { useState, type FormEvent } from 'react';
import { useAuth } from '@/components/auth/auth-provider';
import { Card, SaveBar, TextField, useSaver } from '@/components/admin/kit';
import { changePassword } from '@/services/auth';

const STRONG = /^(?=.*[A-Za-z])(?=.*\d).{8,128}$/;

export default function Account() {
  const { user } = useAuth(); const saver = useSaver();
  const [cur, setCur] = useState(''); const [next, setNext] = useState(''); const [again, setAgain] = useState(''); const [err, setErr] = useState('');
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setErr('');
    if (!STRONG.test(next)) return setErr('New password needs at least 8 characters, with letters and numbers.');
    if (next !== again) return setErr('The new passwords do not match.');
    if (await saver.run(() => changePassword({ currentPassword: cur, newPassword: next }), 'Password changed. Other devices were signed out.')) { setCur(''); setNext(''); setAgain(''); }
  };
  return (
    <div><h1 className="text-[clamp(1.5rem,1.2rem+1.5vw,2.25rem)]">Account</h1><div className="gold-rule mt-3" />
      <form onSubmit={submit} className="mt-8 max-w-xl"><Card title="Change password" hint={`Signed in as ${user?.email ?? ''}`}>
        <TextField label="Current password" type="password" value={cur} onChange={setCur} />
        <TextField label="New password" type="password" value={next} onChange={setNext} hint="At least 8 characters, with letters and numbers. Avoid using your name or email." />
        <TextField label="Repeat new password" type="password" value={again} onChange={setAgain} />
        {err && <p role="alert" className="text-sm text-[#e08a7a]">{err}</p>}
        <SaveBar state={saver.state} label="Change password" />
      </Card></form>
    </div>
  );
}
