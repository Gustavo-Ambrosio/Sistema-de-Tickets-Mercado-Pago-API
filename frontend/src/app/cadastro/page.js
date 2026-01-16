'use client';

import { useForm, Controller } from 'react-hook-form';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import toast from 'react-hot-toast';
import InputMask from 'react-input-mask';

export default function RegisterPage() {
  const { control, register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      cpf: '',
      celular: ''
    }
  });
  const router = useRouter();
  const registerUser = useAuthStore((state) => state.register);

  const onSubmit = async (data) => {
    toast.dismiss(); // Dismiss any previous toasts

    const userData = {
      ...data,
      cpf: data.cpf.replace(/[^\d]/g, ''), // Remove mask
      celular: data.celular.replace(/[^\d]/g, ''), // Remove mask
    };

    const response = await registerUser(userData);

    if (response.success) {
      toast.success('Cadastro realizado com sucesso! Você já está logado.');
      router.push('/meus-ingressos'); // Redirect to user's tickets page
    } else {
      toast.error(response.error || 'Erro ao fazer cadastro.');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-theme(spacing.20))] py-12 px-4">
      <div className="card w-full max-w-md p-8 space-y-6">
        <h2 className="text-3xl font-bold font-display text-center gradient-text">Cadastro</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label htmlFor="nome" className="label-field">Nome Completo</label>
            <input
              id="nome"
              type="text"
              className="input-field"
              placeholder="Seu nome completo"
              {...register('nome', { required: 'Nome é obrigatório' })}
            />
            {errors.nome && <p className="text-red-500 text-sm mt-1">{errors.nome.message}</p>}
          </div>

          <div>
            <label htmlFor="cpf" className="label-field">CPF</label>
            <Controller
              name="cpf"
              control={control}
              rules={{ required: 'CPF é obrigatório', pattern: {value: /^\d{3}\.\d{3}\.\d{3}-\d{2}$/, message: 'Formato de CPF inválido'} }}
              render={({ field }) => (
                <InputMask
                  mask="999.999.999-99"
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  className="input-field"
                  placeholder="000.000.000-00"
                >
                  {(inputProps) => <input id="cpf" type="text" {...inputProps} />}
                </InputMask>
              )}
            />
            {errors.cpf && <p className="text-red-500 text-sm mt-1">{errors.cpf.message}</p>}
          </div>

          <div>
            <label htmlFor="dataNascimento" className="label-field">Data de Nascimento</label>
            <input
              id="dataNascimento"
              type="date"
              className="input-field"
              {...register('dataNascimento', { required: 'Data de Nascimento é obrigatória' })}
            />
            {errors.dataNascimento && <p className="text-red-500 text-sm mt-1">{errors.dataNascimento.message}</p>}
          </div>

          <div>
            <label htmlFor="email" className="label-field">Email</label>
            <input
              id="email"
              type="email"
              className="input-field"
              placeholder="seu@email.com"
              {...register('email', {
                required: 'Email é obrigatório',
                pattern: {
                  value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/,
                  message: 'Email inválido'
                }
              })}
            />
            {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label htmlFor="celular" className="label-field">Celular</label>
            <Controller
              name="celular"
              control={control}
              rules={{ required: 'Celular é obrigatório', pattern: {value: /^\(\d{2}\) \d{5}-\d{4}$/, message: 'Formato de celular inválido'} }}
              render={({ field }) => (
                <InputMask
                  mask="(99) 99999-9999"
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  className="input-field"
                  placeholder="(00) 90000-0000"
                >
                  {(inputProps) => <input id="celular" type="text" {...inputProps} />}
                </InputMask>
              )}
            />
            {errors.celular && <p className="text-red-500 text-sm mt-1">{errors.celular.message}</p>}
          </div>

          <div>
            <label htmlFor="senha" className="label-field">Senha</label>
            <input
              id="senha"
              type="password"
              className="input-field"
              placeholder="********"
              {...register('senha', {
                required: 'Senha é obrigatória',
                minLength: {
                  value: 6,
                  message: 'A senha deve ter no mínimo 6 caracteres'
                }
              })}
            />
            {errors.senha && <p className="text-red-500 text-sm mt-1">{errors.senha.message}</p>}
          </div>
          <button type="submit" className="btn-primary w-full">Cadastrar</button>
        </form>
        <p className="text-center text-sm text-white/70">
          Já tem uma conta?{' '}
          <Link href="/login" className="text-primary-400 hover:underline">Faça login</Link>
        </p>
      </div>
    </div>
  );
}
