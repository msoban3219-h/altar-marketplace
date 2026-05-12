import "./globals.css"; // Fixed path
import Header from "../components/Header";
import Footer from "../components/Footer";
import { AuthProvider } from "../contexts/AuthContext";
import { CartProvider } from "../contexts/CartContext";
import { AIProvider } from "../contexts/AIContext";
import { MessageProvider } from "../contexts/MessageContext";
import { EscrowProvider } from "../contexts/EscrowContext";
import { RegionProvider } from "../contexts/RegionContext";
import { ModalProvider } from "../contexts/ModalContext";
import { WishlistProvider } from "../contexts/WishlistContext";
import { GoogleOAuthProvider } from '@react-oauth/google';

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet" />
      </head>
      <body suppressHydrationWarning className="font-sans bg-black text-black antialiased selection:bg-[#1dbf73] selection:text-white">
        <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID}>
          <RegionProvider>
            <ModalProvider>
              <AuthProvider>
                <MessageProvider>
                  <AIProvider>
                    <WishlistProvider>
                      <EscrowProvider>
                        <CartProvider>
                          <Header />
                          <main className="min-h-screen">
                            {children}
                          </main>
                          <Footer />
                        </CartProvider>
                      </EscrowProvider>
                    </WishlistProvider>
                  </AIProvider>
                </MessageProvider>
              </AuthProvider>
            </ModalProvider>
          </RegionProvider>
        </GoogleOAuthProvider>
      </body>
    </html>
  );
}
