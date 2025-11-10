import './globals.css';
import Header from '@/components/Header';
import { CartProvider } from '@/components/CartProvider';

export const metadata = {
  title: 'Fullstack Starter',
  description: 'Next.js + Express + MongoDB'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>
        <CartProvider>
          <div className="container">
            <Header />
            {children}
          </div>
        </CartProvider>
      </body>
    </html>
  );
}


