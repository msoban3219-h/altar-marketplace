import "./globals.css"; // Fixed path
import Header from "../components/Header";
import { AuthProvider } from "../contexts/AuthContext";
import { CartProvider } from "../contexts/CartContext";
import { AIProvider } from "../contexts/AIContext";
import { MessageProvider } from "../contexts/MessageContext";
import { EscrowProvider } from "../contexts/EscrowContext";

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet" />
      </head>
      <body suppressHydrationWarning className="font-sans bg-black text-black antialiased selection:bg-[#1dbf73] selection:text-white">
        <AuthProvider>
          <MessageProvider>
            <AIProvider>
              <EscrowProvider>
                <CartProvider>
                  <Header />
                  <main className="min-h-screen">
                    {children}
                  </main>
                </CartProvider>
              </EscrowProvider>
            </AIProvider>
          </MessageProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
