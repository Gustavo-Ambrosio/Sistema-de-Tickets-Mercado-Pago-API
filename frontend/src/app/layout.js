import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { Inter, Bebas_Neue, Teko } from 'next/font/google';
import './globals.css';
import { Toaster } from 'react-hot-toast';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const bebas_neue = Bebas_Neue({
  weight: ['400'],
  subsets: ['latin'],
  variable: '--font-display',
});
const teko = Teko({
  weight: ['400', '500', '600', '700'],
  subsets: ['latin'],
  variable: '--font-title',
});

export const metadata = {
  title: 'CARNAVRAU 2026 - O melhor Carnaval de Pato Branco | 46 Produções',
  description: 'Garanta seu ingresso para o CARNAVRAU 2026! Open bar completo, DJs de primeira e som de qualidade. 28 de fevereiro em Pato Branco/PR. Uma produção 46 Produções.',
  keywords: 'carnavrau, carnaval, pato branco, open bar, festa, balada, ingresso, evento, 2026, 46 produções',
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${bebas_neue.variable} ${teko.variable}`}>
      <body className="font-sans">
        <Navbar />
        <main className="pt-20">
          {children}
        </main>
        <Footer />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#1f2937',
              color: '#fff',
              borderRadius: '10px',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            },
            success: {
              iconTheme: {
                primary: '#10b981',
                secondary: '#fff',
              },
            },
            error: {
              iconTheme: {
                primary: '#ef4444',
                secondary: '#fff',
              },
            },
          }}
        />
      </body>
    </html>
  );
}
