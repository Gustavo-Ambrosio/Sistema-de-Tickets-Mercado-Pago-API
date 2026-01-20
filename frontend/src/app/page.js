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
  Clock,
  Beer,
} from 'lucide-react';

export default function Home() {
  return (
    <main className="min-h-screen overflow-x-hidden">
      {/* HERO SECTION */}
      <section className="relative pt-24 sm:pt-32 pb-12 sm:pb-20 px-3 sm:px-4 overflow-hidden">
        {/* Background Effects */}
        <AuroraBackground className="absolute inset-0" />
        <Particles count={50} colors={['#8B5CF6', '#EC4899', '#3B82F6', '#FB923C']} />
        <GridPattern
          className="absolute inset-0 opacity-20 text-primary-400/20"
          width={30}
          height={30}
        />
        <Confetti />

        <div className="container mx-auto text-center relative z-10 px-2">
          <FadeIn direction="up" duration={0.8}>
            <div className="mb-3 sm:mb-4">
              <span className="text-xs sm:text-sm md:text-base uppercase tracking-widest text-primary-400 font-semibold">
                <GlitchText speed={0.7} enableShadows enableOnHover={false}>
                  46 Produções
                </GlitchText>
                {' '}apresenta
              </span>
            </div>
            <h1 className="text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-semibold font-title mb-4 sm:mb-6 animate-float tracking-wide">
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
                  className="font-title"
                />
              </span>
            </h1>
          </FadeIn>

          <FadeIn direction="up" duration={0.8} delay={0.2}>
            <p className="text-lg sm:text-xl md:text-2xl lg:text-3xl mb-3 sm:mb-4 text-white font-bold px-2">
              O melhor Carnaval de Pato Branco 🎉
            </p>
            <p className="text-sm sm:text-base md:text-lg lg:text-xl mb-6 sm:mb-8 text-white/90 max-w-2xl mx-auto px-2 leading-relaxed">
              Open Bar das 19h às 22h
              <br className="sm:hidden" />
              <span className="hidden sm:inline"> • </span>
              Mansão Maromba • Chopp Brahma • Budweiser
            </p>
          </FadeIn>

          <FadeIn direction="up" duration={0.8} delay={0.3}>
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 justify-center items-center mb-8 sm:mb-12 px-2">
              <div className="flex items-center gap-2 text-sm sm:text-base md:text-lg backdrop-blur-sm bg-white/5 px-3 sm:px-4 py-2 rounded-full border border-white/10 w-full sm:w-auto justify-center">
                <Calendar className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-primary-400 flex-shrink-0" />
                <span className="whitespace-nowrap">28/02 • A partir das 14h</span>
              </div>
              <div className="flex items-center gap-2 text-sm sm:text-base md:text-lg backdrop-blur-sm bg-white/5 px-3 sm:px-4 py-2 rounded-full border border-white/10 w-full sm:w-auto justify-center">
                <MapPin className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-secondary-400 flex-shrink-0" />
                <span className="whitespace-nowrap">Numem - Pato Branco</span>
              </div>
            </div>
          </FadeIn>

          <FadeIn direction="up" duration={0.8} delay={0.4}>
            <Link href="/cadastro" className="btn-primary text-base sm:text-lg md:text-xl inline-flex items-center gap-2 shadow-2xl shadow-primary-500/50 hover:shadow-primary-500/70 transition-all px-6 sm:px-8 py-3 sm:py-4">
              Garantir Ingresso
              <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </Link>

            <p className="mt-3 sm:mt-4 text-xs sm:text-sm text-white/70">
              Vagas limitadas • Somente +18 anos
            </p>
          </FadeIn>
        </div>
      </section>

      {/* DESTAQUES RÁPIDOS */}
      <section className="py-6 sm:py-8 px-3 sm:px-4 bg-gradient-to-r from-primary-500/20 via-secondary-500/20 to-primary-500/20">
        <div className="container mx-auto">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 max-w-4xl mx-auto">
            <div className="flex flex-col items-center text-center p-3 sm:p-4 rounded-xl bg-white/5 backdrop-blur-sm">
              <Clock className="w-6 h-6 sm:w-8 sm:h-8 text-primary-400 mb-2" />
              <span className="text-xs sm:text-sm text-white/70">Início</span>
              <span className="text-sm sm:text-base font-bold">14h</span>
            </div>
            <div className="flex flex-col items-center text-center p-3 sm:p-4 rounded-xl bg-white/5 backdrop-blur-sm">
              <Beer className="w-6 h-6 sm:w-8 sm:h-8 text-secondary-400 mb-2" />
              <span className="text-xs sm:text-sm text-white/70">Open Bar</span>
              <span className="text-sm sm:text-base font-bold">19h - 22h</span>
            </div>
            <div className="flex flex-col items-center text-center p-3 sm:p-4 rounded-xl bg-white/5 backdrop-blur-sm">
              <Users className="w-6 h-6 sm:w-8 sm:h-8 text-green-400 mb-2" />
              <span className="text-xs sm:text-sm text-white/70">Capacidade</span>
              <span className="text-sm sm:text-base font-bold">600+</span>
            </div>
            <div className="flex flex-col items-center text-center p-3 sm:p-4 rounded-xl bg-white/5 backdrop-blur-sm">
              <Zap className="w-6 h-6 sm:w-8 sm:h-8 text-yellow-400 mb-2" />
              <span className="text-xs sm:text-sm text-white/70">1º Lote</span>
              <span className="text-sm sm:text-base font-bold">R$ 120</span>
            </div>
          </div>
        </div>
      </section>

      {/* LOTES DE INGRESSOS */}
      <section id="ingressos" className="py-12 sm:py-20 px-3 sm:px-4 bg-black/30 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary-500/5 to-transparent"></div>

        <div className="container mx-auto relative z-10">
          <FadeIn direction="up">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold font-display text-center mb-3 sm:mb-4">
              Ingressos por Lote
            </h2>
            <p className="text-center text-white/70 mb-8 sm:mb-12 max-w-2xl mx-auto text-sm sm:text-base px-2">
              Compre agora e economize. Quanto mais cedo, melhor o preço!
            </p>
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 md:gap-8 max-w-5xl mx-auto">
            {/* Lote 1 */}
            <FadeIn direction="up" delay={0.1}>
              <AnimatedCard className="card text-center border-2 border-green-500 shadow-xl shadow-green-500/20 p-4 sm:p-6" glowColor="rgba(34, 197, 94, 0.4)">
                <div className="bg-green-500 text-white py-2 rounded-t-lg -mt-4 sm:-mt-6 -mx-4 sm:-mx-6 mb-3 sm:mb-4 flex items-center justify-center gap-2">
                  <Zap className="w-3 h-3 sm:w-4 sm:h-4" />
                  <p className="font-bold text-sm sm:text-base">1º LOTE - DISPONÍVEL</p>
                </div>
                <h3 className="text-2xl sm:text-3xl font-bold mb-2 text-green-400">R$ 120,00</h3>
                <p className="text-white/70 mb-3 sm:mb-4 font-semibold text-sm sm:text-base">🔥 Melhor preço!</p>
                <ul className="text-left space-y-1.5 sm:space-y-2 mb-4 sm:mb-6 text-sm sm:text-base">
                  <li>✅ Open Bar (19h às 22h)</li>
                  <li>✅ Chopp Brahma e Budweiser</li>
                  <li>✅ 450 vagas</li>
                </ul>
                <Link href="/cadastro" className="btn-primary w-full bg-green-500 hover:bg-green-600 text-sm sm:text-base py-2.5 sm:py-3">
                  Comprar Agora
                </Link>
              </AnimatedCard>
            </FadeIn>

            {/* Lote 2 */}
            <FadeIn direction="up" delay={0.2}>
              <AnimatedCard className="card text-center p-4 sm:p-6" glowColor="rgba(139, 92, 246, 0.3)">
                <div className="bg-primary-500/50 text-white py-2 rounded-t-lg -mt-4 sm:-mt-6 -mx-4 sm:-mx-6 mb-3 sm:mb-4">
                  <p className="font-bold text-sm sm:text-base">2º LOTE</p>
                </div>
                <h3 className="text-2xl sm:text-3xl font-bold mb-2">R$ 140,00</h3>
                <p className="text-white/70 mb-3 sm:mb-4 text-sm sm:text-base">Após 450 ingressos</p>
                <ul className="text-left space-y-1.5 sm:space-y-2 mb-4 sm:mb-6 text-sm sm:text-base">
                  <li>✅ Open Bar (19h às 22h)</li>
                  <li>✅ Chopp Brahma e Budweiser</li>
                  <li>✅ Até 600 ingressos</li>
                </ul>
                <button disabled className="btn-secondary w-full opacity-50 cursor-not-allowed text-sm sm:text-base py-2.5 sm:py-3">
                  Em Breve
                </button>
              </AnimatedCard>
            </FadeIn>

            {/* Lote 3 */}
            <FadeIn direction="up" delay={0.3}>
              <AnimatedCard className="card text-center p-4 sm:p-6" glowColor="rgba(251, 146, 60, 0.3)">
                <div className="bg-orange-500/50 text-white py-2 rounded-t-lg -mt-4 sm:-mt-6 -mx-4 sm:-mx-6 mb-3 sm:mb-4">
                  <p className="font-bold text-sm sm:text-base">3º LOTE</p>
                </div>
                <h3 className="text-2xl sm:text-3xl font-bold mb-2">R$ 160,00</h3>
                <p className="text-white/70 mb-3 sm:mb-4 text-sm sm:text-base">Após 600 ingressos</p>
                <ul className="text-left space-y-1.5 sm:space-y-2 mb-4 sm:mb-6 text-sm sm:text-base">
                  <li>✅ Open Bar (19h às 22h)</li>
                  <li>✅ Chopp Brahma e Budweiser</li>
                  <li>✅ Últimas vagas</li>
                </ul>
                <button disabled className="btn-secondary w-full opacity-50 cursor-not-allowed text-sm sm:text-base py-2.5 sm:py-3">
                  Em Breve
                </button>
              </AnimatedCard>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* CARACTERÍSTICAS DO EVENTO */}
      <section id="sobre" className="py-12 sm:py-20 px-3 sm:px-4">
        <div className="container mx-auto">
          <FadeIn direction="up">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold font-display text-center mb-3 sm:mb-4">
              O que te espera
            </h2>
            <p className="text-center text-white/70 mb-8 sm:mb-12 max-w-2xl mx-auto text-sm sm:text-base px-2">
              Um dia completo com tudo que você precisa para aproveitar
            </p>
          </FadeIn>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 md:gap-8 max-w-5xl mx-auto">
            <FadeIn direction="up" delay={0.1}>
              <AnimatedCard className="card text-center p-4 sm:p-6" glowColor="rgba(139, 92, 246, 0.3)">
                <Music className="w-12 h-12 sm:w-16 sm:h-16 text-primary-400 mx-auto mb-3 sm:mb-4" />
                <h3 className="text-lg sm:text-xl font-bold mb-2">DJs de Primeira</h3>
                <p className="text-white/70 text-sm sm:text-base">
                  Line-up com os melhores DJs da região. Som de qualidade o dia todo.
                </p>
              </AnimatedCard>
            </FadeIn>

            <FadeIn direction="up" delay={0.2}>
              <AnimatedCard className="card text-center p-4 sm:p-6" glowColor="rgba(236, 72, 153, 0.3)">
                <Sparkles className="w-12 h-12 sm:w-16 sm:h-16 text-secondary-400 mx-auto mb-3 sm:mb-4" />
                <h3 className="text-lg sm:text-xl font-bold mb-2">Open Bar (19h às 22h)</h3>
                <p className="text-white/70 text-sm sm:text-base">
                  Mansão Maromba, Chopp Brahma, Budweiser e água. 3 horas de open bar!
                </p>
              </AnimatedCard>
            </FadeIn>

            <FadeIn direction="up" delay={0.3}>
              <AnimatedCard className="card text-center p-4 sm:p-6 sm:col-span-2 md:col-span-1" glowColor="rgba(34, 197, 94, 0.3)">
                <Shield className="w-12 h-12 sm:w-16 sm:h-16 text-green-400 mx-auto mb-3 sm:mb-4" />
                <h3 className="text-lg sm:text-xl font-bold mb-2">Segurança Profissional</h3>
                <p className="text-white/70 text-sm sm:text-base">
                  Equipe treinada e primeiros socorros. Curta com tranquilidade.
                </p>
              </AnimatedCard>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* LOCAL */}
      <section id="local" className="py-12 sm:py-20 px-3 sm:px-4 bg-black/30 relative overflow-hidden">
        <GridPattern
          className="absolute inset-0 opacity-10 text-white/10"
          width={40}
          height={40}
        />

        <div className="container mx-auto text-center relative z-10">
          <FadeIn direction="up">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold font-display mb-3 sm:mb-4">
              Local do Evento
            </h2>
            <p className="text-base sm:text-lg md:text-xl mb-6 sm:mb-8 text-white/80">Numem - Pato Branco/PR</p>
          </FadeIn>

          <FadeIn direction="up" delay={0.2}>
            <div className="w-full max-w-4xl h-48 sm:h-64 md:h-80 mx-auto rounded-lg overflow-hidden card shadow-2xl">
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
            <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row flex-wrap justify-center gap-2 sm:gap-4 px-2">
              <div className="flex items-center gap-2 backdrop-blur-sm bg-white/5 px-3 sm:px-4 py-2 rounded-full border border-white/10 justify-center text-sm sm:text-base">
                <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-primary-400 flex-shrink-0" />
                <span>Estacionamento gratuito</span>
              </div>
              <div className="flex items-center gap-2 backdrop-blur-sm bg-white/5 px-3 sm:px-4 py-2 rounded-full border border-white/10 justify-center text-sm sm:text-base">
                <Users className="w-4 h-4 sm:w-5 sm:h-5 text-secondary-400 flex-shrink-0" />
                <span>Capacidade: 600+ pessoas</span>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="py-12 sm:py-16 px-3 sm:px-4 bg-gradient-to-r from-primary-500/20 via-secondary-500/20 to-primary-500/20">
        <div className="container mx-auto text-center">
          <FadeIn direction="up">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold mb-3 sm:mb-4">
              Não perca essa festa! 🎊
            </h2>
            <p className="text-white/70 mb-6 sm:mb-8 text-sm sm:text-base max-w-xl mx-auto px-2">
              Garanta seu ingresso no 1º lote e economize. Vagas limitadas!
            </p>
            <Link href="/cadastro" className="btn-primary text-base sm:text-lg inline-flex items-center gap-2 px-6 sm:px-8 py-3 sm:py-4">
              Comprar Ingresso
              <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </Link>
          </FadeIn>
        </div>
      </section>
    </main>
  );
}
