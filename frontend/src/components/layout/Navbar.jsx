import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import LogoMark from '../common/LogoMark';
import SearchAutocomplete from '../common/SearchAutocomplete';

const navLinks = [
  { label: 'New Arrivals', to: '/shop?sort=newest' },
  { label: 'Shop All', to: '/shop' },
  { label: 'Collections', to: '/collections' },
  { label: '🔥 Flash Sales', to: '/flash-sales' },
  { label: 'Bespoke', to: '/bespoke' },
  { label: 'Our Story', to: '/our-story' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const { totalQuantity } = useCart();
  const { wishlist } = useWishlist();
  const navigate = useNavigate();
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close the account dropdown on outside click. Using a document listener
  // (rather than a `fixed inset-0` catcher) avoids relying on a containing
  // block that backdrop-blur on the nav would otherwise break.
  useEffect(() => {
    if (!accountMenuOpen) return undefined;
    const onClick = (e) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [accountMenuOpen]);

  // Lock body scroll while the mobile menu is open, and allow closing with Escape.
  useEffect(() => {
    if (!mobileOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => e.key === 'Escape' && setMobileOpen(false);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/shop?keyword=${encodeURIComponent(searchTerm.trim())}`);
      setSearchOpen(false);
      setSearchTerm('');
    }
  };

  return (
    <nav
      className={`fixed top-0 w-full z-50 bg-white/60 backdrop-blur-md border-b border-white/40 transition-all duration-300 ${
        scrolled ? 'shadow-sm h-16 rounded-full' : 'h-20 '
      }`}
    >
      <div className="flex justify-between items-center px-margin-mobile md:px-1 h-full max-w-container-max mx-auto">
        <Link to="/" className="flex items-center gap-unit-sm md:gap-unit-md flex-shrink-0">
          <LogoMark size={34} />
          <span className="font-headline-md text-xl md:text-headline-md font-bold text-primary whitespace-nowrap">
            Plated House
          </span>
        </Link>

        <div className="hidden lg:flex gap-unit-lg items-center">
          {navLinks.map((link) => (
            <NavLink
              key={link.label}
              to={link.to}
              className={({ isActive }) =>
                `font-label-md text-label-md transition-colors duration-300 pb-1 ${
                  isActive
                    ? 'text-primary border-b-2 border-primary'
                    : 'text-on-surface-variant hover:text-primary'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </div>

        <div className="flex items-center gap-1 md:gap-unit-md">
          <button
            onClick={() => setSearchOpen((s) => !s)}
            className="material-symbols-outlined text-primary p-2 hover:scale-110 transition-transform"
            aria-label="Search"
          >
            search
          </button>

          <Link
            to="/wishlist"
            className="relative material-symbols-outlined text-primary p-2 hover:scale-110 transition-transform"
            aria-label="Wishlist"
          >
            favorite
            {wishlist.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-primary text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                {wishlist.length}
              </span>
            )}
          </Link>

          <Link
            to="/cart"
            className="relative material-symbols-outlined text-primary p-2 hover:scale-110 transition-transform"
            aria-label="Cart"
          >
            shopping_bag
            {totalQuantity > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-primary text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                {totalQuantity}
              </span>
            )}
          </Link>

          <div className="relative hidden sm:block" ref={accountMenuRef}>
            <button
              onClick={() => setAccountMenuOpen((o) => !o)}
              className="material-symbols-outlined text-primary p-2 hover:scale-110 transition-transform"
              aria-label="Account"
            >
              person
            </button>
            {accountMenuOpen && (
              <div className="absolute right-0 mt-2 w-48 liquid-glass !bg-white/95 rounded-lg shadow-xl py-2 z-20">
                {isAuthenticated ? (
                  <>
                    <p className="px-4 py-2 font-label-md text-label-md text-on-surface truncate border-b border-outline-variant/30">
                      Hi, {user?.name?.split(' ')[0]}
                    </p>
                    <Link
                      to="/account/orders"
                      onClick={() => setAccountMenuOpen(false)}
                      className="block px-4 py-2 font-body-md text-body-md text-on-surface-variant hover:text-primary hover:bg-surface-container-low"
                    >
                      My Orders
                    </Link>
                    <Link
                      to="/account/profile"
                      onClick={() => setAccountMenuOpen(false)}
                      className="block px-4 py-2 font-body-md text-body-md text-on-surface-variant hover:text-primary hover:bg-surface-container-low"
                    >
                      Profile
                    </Link>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setAccountMenuOpen(false)}
                        className="block px-4 py-2 font-body-md text-body-md text-primary font-medium hover:bg-surface-container-low"
                      >
                        Management Panel
                      </Link>
                    )}
                    <button
                      onClick={() => {
                        logout();
                        setAccountMenuOpen(false);
                        navigate('/');
                      }}
                      className="w-full text-left px-4 py-2 font-body-md text-body-md text-error hover:bg-surface-container-low"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setAccountMenuOpen(false)}
                      className="block px-4 py-2 font-body-md text-body-md text-on-surface-variant hover:text-primary hover:bg-surface-container-low"
                    >
                      Login
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setAccountMenuOpen(false)}
                      className="block px-4 py-2 font-body-md text-body-md text-on-surface-variant hover:text-primary hover:bg-surface-container-low"
                    >
                      Create Account
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>

          <button
            onClick={() => setMobileOpen(true)}
            className="material-symbols-outlined text-primary p-2 lg:hidden"
            aria-label="Open menu"
          >
            menu
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="absolute top-full left-0 w-full bg-white/95 backdrop-blur-md border-b border-outline-variant/30 shadow-sm py-4 px-margin-mobile md:px-margin-desktop z-40">
          <div className="max-w-container-max mx-auto">
            <SearchAutocomplete onClose={() => setSearchOpen(false)} />
          </div>
        </div>
      )}

      {/*
        Rendered through a portal into document.body. The nav above has
        `backdrop-blur-md` (backdrop-filter), which - per the CSS spec - creates
        a new containing block for `position: fixed` descendants. Without the
        portal, this full-screen menu would be clipped to the nav's own small
        height instead of covering the viewport, which is why it looked broken
        on small screens.
      */}
      {mobileOpen &&
        createPortal(
          <div className="fixed inset-0 z-[100] lg:hidden">
            <div className="absolute inset-0 bg-on-surface/40" onClick={() => setMobileOpen(false)} />
            <div className="absolute right-0 top-0 h-full w-80 max-w-[85vw] bg-surface shadow-2xl p-6 flex flex-col overflow-y-auto animate-fadeIn">
              <div className="flex justify-between items-center mb-unit-lg">
                <span className="font-headline-md text-headline-md text-primary">Menu</span>
                <button onClick={() => setMobileOpen(false)} aria-label="Close menu">
                  <span className="material-symbols-outlined text-on-surface-variant">close</span>
                </button>
              </div>
              <div className="flex flex-col gap-1">
                {navLinks.map((link) => (
                  <NavLink
                    key={link.label}
                    to={link.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `font-label-md text-label-md py-3 border-b border-outline-variant/20 ${
                        isActive ? 'text-primary' : 'text-on-surface-variant'
                      }`
                    }
                  >
                    {link.label}
                  </NavLink>
                ))}
              </div>
              <div className="mt-auto flex flex-col gap-3 pt-unit-lg border-t border-outline-variant/20">
                {isAuthenticated ? (
                  <>
                    <Link
                      to="/account/orders"
                      onClick={() => setMobileOpen(false)}
                      className="font-label-md text-label-md text-on-surface-variant"
                    >
                      My Orders
                    </Link>
                    <Link
                      to="/account/profile"
                      onClick={() => setMobileOpen(false)}
                      className="font-label-md text-label-md text-on-surface-variant"
                    >
                      Profile
                    </Link>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setMobileOpen(false)}
                        className="font-label-md text-label-md text-primary"
                      >
                        Management Panel
                      </Link>
                    )}
                    <button
                      onClick={() => {
                        logout();
                        setMobileOpen(false);
                        navigate('/');
                      }}
                      className="text-left font-label-md text-label-md text-error"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="shiny-gold-gradient text-white text-center py-3 rounded-full font-label-md text-label-md"
                  >
                    Login / Sign Up
                  </Link>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </nav>
  );
}
