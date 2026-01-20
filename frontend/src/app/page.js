'use client';

import Confetti from '@/components/Confetti';
import AuroraBackground from '@/components/AuroraBackground';
import Particles from '@/components/Particles';
import FadeIn from '@/components/FadeIn';
import AnimatedCard from '@/components/AnimatedCard';
import CountUp from '@/components/CountUp';
import GridPattern from '@/components/GridPattern';
import Shuffle from '@/components/Shuffle';
import GlitchText from '@/components/GlitchText';
import Link from 'next/link';
import {
  Calendar,
  MapPin,
  Music,
  Shield,
  Sparkles,
  ArrowRight,
  Users,
  Zap,
} from 'lucide-react';

export default function Home() {
  return (
    <main className="min-h-screen">
      {/* HERO SECTION */}
      <section className="relative pt-32 pb-20 px-4 overflow-hidden">
        {/* Background Effects */}
        <AuroraBackground className="absolute inset-0" />
        <Particles count={80} colors={['#8B5CF6', '#EC4899', '#3B82F6', '#FB923C']} />
        <GridPattern
          className="absolute inset-0 opacity-20 text-primary-400/20"
          width={30}
          height={30}
        />
        <Confetti />

        <div className="container mx-auto text-center relative z-10">
          <FadeIn direction="up" duration={0.8}>
            <div className="mb-4">
              <span className="text-sm md:text-base uppercase tracking-widest text-primary-400 font-semibold">
                <GlitchText speed={0.7} enableShadows enableOnHover={false}>
                  46 Produções
                </GlitchText>
                {' '}apresenta
              </span>
            </div>
            <h1 className="text-6xl md:text-8xl font-bold font-display mb-6 animate-float">
              <span className="gradient-text text-shadow drop-shadow-2xl">
                <Shuffle
                  text="CARNAVRAU"
                  shuffleDirection="right"
                  duration={0.4}
                  shuffleTimes={2}
                  ease="power3.out"
                  stagger={0.05}
                  threshold={0.1}
                  triggerOnce={false}
                  triggerOnHover
                  loop={true}
                  loopDelay={5}
                />
              </span>
              <br />
              <span className="text-white text-shadow drop-shadow-2xl text-4xl md:text-6xl">
                2026
              </span>
            </h1>
          </FadeIn>

          <FadeIn direction="up" duration={0.8} delay={0.2}>
            <p className="text-xl md:text-3xl mb-4 text-white font-bold">
              O melhor Carnaval de Pato Branco 🎉
            </p>
            <p className="text-lg md:text-xl mb-8 text-white/90 max-w-2xl mx-auto">
              Open Bar das 19h às 22h • Mansão Maromba • Chopp Brahma • Budweiser
              <br />
              14 de fevereiro - Um dia inteiro pra lembrar!
            </p>
          </FadeIn>

          <FadeIn direction="up" duration={0.8} delay={0.3}>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
              <div className="flex items-center gap-2 text-lg backdrop-blur-sm bg-white/5 px-4 py-2 rounded-full border border-white/10">
                <Calendar className="w-6 h-6 text-primary-400" />
                <span>14/02 • A partir das 14h</span>
              </div>
              <div className="flex items-center gap-2 text-lg backdrop-blur-sm bg-white/5 px-4 py-2 rounded-full border border-white/10">
                <MapPin className="w-6 h-6 text-secondary-400" />
                <span>Numem - Pato Branco</span>
              </div>
            </div>
          </FadeIn>

          <FadeIn direction="up" duration={0.8} delay={0.4}>
            <Link href="/cadastro" className="btn-primary text-xl inline-flex items-center gap-2 shadow-2xl shadow-primary-500/50 hover:shadow-primary-500/70 transition-all">
              Garantir Ingresso
              <ArrowRight className="w-5 h-5" />
            </Link>

            <p className="mt-4 text-sm text-white/70">
              Vagas limitadas • Somente +18 anos
            </p>
          </FadeIn>
        </div>
      </section>

      {/* LOTES DE INGRESSOS */}
      <section id="ingressos" className="py-20 px-4 bg-black/30 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary-500/5 to-transparent"></div>

        <div className="container mx-auto relative z-10">
          <FadeIn direction="up">
            <h2 className="text-4xl font-bold font-display text-center mb-4">
              Ingressos por Lote
            </h2>
            <p className="text-center text-white/70 mb-12 max-w-2xl mx-auto">
              Compre agora e economize. Quanto mais cedo, melhor o preço!
            </p>
          </FadeIn>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {/* Lote 1 */}
            <FadeIn direction="up" delay={0.1}>
              <AnimatedCard className="card text-center border-2 border-green-500 shadow-xl shadow-green-500/20" glowColor="rgba(34, 197, 94, 0.4)">
                <div className="bg-green-500 text-white py-2 rounded-t-lg -mt-6 -mx-6 mb-4 flex items-center justify-center gap-2">
                  <Zap className="w-4 h-4" />
                  <p className="font-bold">1º LOTE - DISPONÍVEL</p>
                </div>
                <h3 className="text-3xl font-bold mb-2 text-green-400">R$ 120,00</h3>
                <p className="text-white/70 mb-4 font-semibold">🔥 Melhor preço!</p>
                <ul className="text-left space-y-2 mb-6">
                  <li>✅ Open Bar (19h às 22h)</li>
                  <li>✅ Chopp Brahma e Budweiser</li>
                  <li>✅ 450 vagas</li>
                </ul>
                <Link href="/cadastro" className="btn-primary w-full bg-green-500 hover:bg-green-600">
                  Comprar Agora
                </Link>
              </AnimatedCard>
            </FadeIn>

            {/* Lote 2 */}
            <FadeIn direction="up" delay={0.2}>
              <AnimatedCard className="card text-center" glowColor="rgba(139, 92, 246, 0.3)">
                <div className="bg-primary-500/50 text-white py-2 rounded-t-lg -mt-6 -mx-6 mb-4">
                  <p className="font-bold">2º LOTE</p>
                </div>
                <h3 className="text-3xl font-bold mb-2">R$ 140,00</h3>
                <p className="text-white/70 mb-4">Após 450 ingressos</p>
                <ul className="text-left space-y-2 mb-6">
                  <li>✅ Open Bar (19h às 22h)</li>
                  <li>✅ Chopp Brahma e Budweiser</li>
                  <li>✅ Até 600 ingressos vendidos</li>
                </ul>
                <button disabled className="btn-secondary w-full opacity-50 cursor-not-allowed">
                  Em Breve
                </button>
              </AnimatedCard>
            </FadeIn>

            {/* Lote 3 */}
            <FadeIn direction="up" delay={0.3}>
              <AnimatedCard className="card text-center" glowColor="rgba(251, 146, 60, 0.3)">
                <div className="bg-orange-500/50 text-white py-2 rounded-t-lg -mt-6 -mx-6 mb-4">
                  <p className="font-bold">3º LOTE</p>
                </div>
                <h3 className="text-3xl font-bold mb-2">R$ 160,00</h3>
                <p className="text-white/70 mb-4">Após 600 ingressos</p>
                <ul className="text-left space-y-2 mb-6">
                  <li>✅ Open Bar (19h às 22h)</li>
                  <li>✅ Chopp Brahma e Budweiser</li>
                  <li>✅ Últimas vagas</li>
                </ul>
                <button disabled className="btn-secondary w-full opacity-50 cursor-not-allowed">
                  Em Breve
                </button>
              </AnimatedCard>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* ESTATÍSTICAS */}
      <section className="py-16 px-4 bg-gradient-to-r from-primary-500/10 via-secondary-500/10 to-primary-500/10">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <FadeIn direction="up" delay={0.1}>
              <div className="text-center">
                <div className="text-5xl md:text-6xl font-bold gradient-text mb-2">
                  <CountUp end={400} suffix="+" />
                </div>
                <p className="text-white/70 text-lg">Pessoas por noite</p>
              </div>
            </FadeIn>

            <FadeIn direction="up" delay={0.2}>
              <div className="text-center">
                <div className="text-5xl md:text-6xl font-bold gradient-text mb-2">
                  <CountUp end={3} suffix="h" />
                </div>
                <p className="text-white/70 text-lg">De Open Bar</p>
              </div>
            </FadeIn>

            <FadeIn direction="up" delay={0.3}>
              <div className="text-center">
                <div className="text-5xl md:text-6xl font-bold gradient-text mb-2">
                  <CountUp end={100} suffix="%" />
                </div>
                <p className="text-white/70 text-lg">Open Bar</p>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* CARACTERÍSTICAS DO EVENTO */}
      <section id="sobre" className="py-20 px-4">
        <div className="container mx-auto">
          <FadeIn direction="up">
            <h2 className="text-4xl font-bold font-display text-center mb-4">
              O que te espera
            </h2>
            <p className="text-center text-white/70 mb-12 max-w-2xl mx-auto">
              Uma noite completa com tudo que você precisa para aproveitar
            </p>
          </FadeIn>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <FadeIn direction="up" delay={0.1}>
              <AnimatedCard className="card text-center" glowColor="rgba(139, 92, 246, 0.3)">
                <Music className="w-16 h-16 text-primary-400 mx-auto mb-4" />
                <h3 className="text-xl font-bold mb-2">DJs de Primeira</h3>
                <p className="text-white/70">
                  Line-up com os melhores DJs da região. Som de qualidade a noite toda.
                </p>
              </AnimatedCard>
            </FadeIn>

            <FadeIn direction="up" delay={0.2}>
              <AnimatedCard className="card text-center" glowColor="rgba(236, 72, 153, 0.3)">
                <Sparkles className="w-16 h-16 text-secondary-400 mx-auto mb-4" />
                <h3 className="text-xl font-bold mb-2">Open Bar (19h às 22h)</h3>
                <p className="text-white/70">
                  Mansão Maromba, Chopp Brahma, Budweiser e água liberados. 3 horas de open bar!
                </p>
              </AnimatedCard>
            </FadeIn>

            <FadeIn direction="up" delay={0.3}>
              <AnimatedCard className="card text-center" glowColor="rgba(34, 197, 94, 0.3)">
                <Shield className="w-16 h-16 text-green-400 mx-auto mb-4" />
                <h3 className="text-xl font-bold mb-2">Segurança Profissional</h3>
                <p className="text-white/70">
                  Equipe treinada e primeiros socorros. Curta com tranquilidade.
                </p>
              </AnimatedCard>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* LOCAL */}
      <section id="local" className="py-20 px-4 bg-black/30 relative overflow-hidden">
        <GridPattern
          className="absolute inset-0 opacity-10 text-white/10"
          width={40}
          height={40}
        />

        <div className="container mx-auto text-center relative z-10">
          <FadeIn direction="up">
            <h2 className="text-4xl font-bold font-display mb-4">
              Local do Evento
            </h2>
            <p className="text-xl mb-8 text-white/80">Numem - Pato Branco/PR</p>
          </FadeIn>

          <FadeIn direction="up" delay={0.2}>
            <div className="w-full max-w-4xl h-80 mx-auto rounded-lg overflow-hidden card shadow-2xl">
               <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3583.568344238545!2d-52.68060308497204!3d-26.0805169834924!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x94f0a8...%20(example)!5e0!3m2!1sen!2sbr!4v..."
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
               ></iframe>
            </div>
          </FadeIn>

          <FadeIn direction="up" delay={0.3}>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <div className="flex items-center gap-2 backdrop-blur-sm bg-white/5 px-4 py-2 rounded-full border border-white/10">
                <MapPin className="w-5 h-5 text-primary-400" />
                <span>Estacionamento gratuito</span>
              </div>
              <div className="flex items-center gap-2 backdrop-blur-sm bg-white/5 px-4 py-2 rounded-full border border-white/10">
                <Users className="w-5 h-5 text-secondary-400" />
                <span>Capacidade: 400 pessoas</span>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>
    </main>
  );
}
