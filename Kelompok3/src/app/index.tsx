import { useEffect, useState } from 'react';
import { Redirect } from 'expo-router';
import { getToken, getMember } from '@/services/auth.service';

export default function IndexScreen() {
  const [target, setTarget] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const token = await getToken();
      const member = await getMember();

      if (!token || !member) {
        setTarget('/login');
        return;
      }

      if (member.isAdmin) {
        setTarget('/presensi_admin');
      } else if (member.mustChangePassword) {
        setTarget('/register-face');
      } else {
        setTarget('/beranda');
      }
    })();
  }, []);

  if (!target) return null; // tunggu cek sesi

  return <Redirect href={target as any} />;
}
