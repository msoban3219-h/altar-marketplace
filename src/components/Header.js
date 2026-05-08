"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useCart } from "../contexts/CartContext";
import { useAuth } from "../contexts/AuthContext";
import { usePathname } from "next/navigation";

export default function Header() {
  const { cartItems } = useCart();
  const { user, userAvatar, logout } = useAuth();
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <nav className="sticky top-0 z-50 px-4 py-4 sm:px-6">
      <div className="max-w-[1400px] mx-auto bg-black/80 backdrop-blur-xl border border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.4)] rounded-2xl px-6 py-3 flex justify-between items-center transition-all duration-300 hover:border-green-500/30">

        {/* Logo Section */}
        <div className="flex flex-col group">
          <Link href="/" className="text-white font-black text-2xl tracking-tighter hover:text-green-400 transition-colors">
            ALTAR<span className="text-green-500 inline-block group-hover:scale-125 transition-transform duration-300">.</span>
          </Link>
          <p className="hidden sm:block text-[8px] uppercase tracking-[0.3em] text-green-400 font-bold leading-tight">
            Premium AI Network
          </p>
        </div>

        {/* Navigation Links */}
        <div className="flex items-center gap-6 md:gap-8 text-[14px] font-bold text-white/80">
          <Link
            href="/"
            className={`hover:text-green-400 transition-colors relative py-1 ${pathname === "/" ? "text-green-400" : ""}`}
          >
            Home
            {pathname === "/" && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r from-green-600 to-green-400 rounded-full" />}
          </Link>

          <Link
            href="/list-ai"
            className={`hover:text-green-400 transition-colors relative py-1 ${pathname === "/list-ai" ? "text-green-400" : ""}`}
          >
            List AI
            {pathname === "/list-ai" && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r from-green-600 to-green-400 rounded-full" />}
          </Link>

          <Link
            href="/cart"
            className={`hover:text-green-400 transition-colors relative flex items-center gap-2 py-1 ${pathname === "/cart" ? "text-green-400" : ""}`}
          >
            Cart
            {mounted && cartItems?.length > 0 && (
              <span className="bg-green-500 text-white text-[10px] h-5 w-5 flex items-center justify-center rounded-full shadow-lg shadow-green-500/50 animate-in fade-in zoom-in duration-300">
                {cartItems.length}
              </span>
            )}
            {pathname === "/cart" && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r from-green-600 to-green-400 rounded-full" />}
          </Link>

          <div className="flex items-center gap-4 border-l pl-6 border-white/10">
            {user ? (
              <div className="flex items-center gap-4">
                <Link href="/wallet" className="flex items-center gap-2 bg-black hover:bg-white/5 px-3 py-1.5 rounded-xl border border-white/10 hover:border-green-500/50 transition-all group">
                  <span className="text-white/70 group-hover:text-green-400 transition-colors">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"></path><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"></path><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"></path></svg>
                  </span>
                  <span className="text-[12px] font-black text-white/80 group-hover:text-green-400 transition-colors">
                    Wallet
                  </span>
                </Link>
                <Link href="/profile" className="flex items-center gap-2 group">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-green-600 to-green-400 flex items-center justify-center text-white border border-white/10 text-[10px] font-black shadow-md overflow-hidden">
                    {userAvatar ? (
                      <img src={userAvatar} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      user.name?.charAt(0).toUpperCase() || "U"
                    )}
                  </div>
                  <span className="hidden md:inline text-white/80 group-hover:text-green-400 transition-colors">
                    {user.name}
                  </span>
                </Link>
                <button
                  onClick={logout}
                  className="text-[11px] uppercase tracking-wider text-white/60 hover:text-green-400 font-black transition-colors ml-2"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-6">
                <Link href="/signin" className="text-white/70 hover:text-green-400 font-bold transition-colors">Sign In</Link>
                <Link href="/signup" className="bg-gradient-to-r from-green-600 to-green-400 text-white px-6 py-2.5 rounded-xl font-bold hover:shadow-lg hover:shadow-green-500/25 transition-all duration-300 active:scale-95">
                  Join Altar
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

