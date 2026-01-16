'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function GarcomLoginPage() {
  const router = useRouter();

  useEffect(() => {
    // Redireciona para o login centralizado
    router.replace('/sistemas/login');
  }, [router]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex items-center justify-center">
      <div className="text-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mb-4"></div>
        <p className="text-gray-400">Redirecionando...</p>
      </div>
    </div>
  );
}
