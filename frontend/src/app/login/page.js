'use client';

import { useForm } from 'react-hook-form';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const router = useRouter();
  const loginUser = useAuthStore((state) => state.login);

  const onSubmit = async (data) => {
    toast.dismiss(); // Dismiss any previous toasts

    const response = await loginUser(data.email, data.senha);

    if (response.success) {
      toast.success('Login realizado com sucesso!');
      router.push('/meus-ingressos'); // Redirect to user's tickets page
    } else {
      toast.error(response.error || 'Erro ao fazer login.');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-theme(spacing.20))] py-12 px-4">
      <div className="card w-full max-w-md p-8 space-y-6">
        <h2 className="text-3xl font-bold font-display text-center gradient-text">Login</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label htmlFor="email" className="label-field">Email</label>
            <input
              id="email"
              type="email"
              className="input-field"
              placeholder="seu@email.com"
              {...register('email', { required: 'Email é obrigatório' })}
            />
            {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
          </div>
          <div>
            <label htmlFor="senha" className="label-field">Senha</label>
            <input
              id="senha"
              type="password"
              className="input-field"
              placeholder="********"
              {...register('senha', { required: 'Senha é obrigatória' })}
            />
            {errors.senha && <p className="text-red-500 text-sm mt-1">{errors.senha.message}</p>}
          </div>
          <button type="submit" className="btn-primary w-full">Entrar</button>
        </form>
        <p className="text-center text-sm text-white/70">
          Não tem uma conta?{' '}
          <Link href="/cadastro" className="text-primary-400 hover:underline">Cadastre-se</Link>
        </p>
        <p className="text-center text-sm text-white/70">
          <Link href="/recuperar-senha" className="text-primary-400 hover:underline">Esqueceu a senha?</Link>
        </p>
      </div>
    </div>
  );
}
