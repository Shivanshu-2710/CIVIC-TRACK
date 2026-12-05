
import { useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <a href="#about" className="brand" onClick={closeMenu}>
          <span className="brand-mark">C</span>
          <span className="brand-name">
            Civic<span>Track</span>
          </span>
        </a>

        <nav className={`nav-links ${menuOpen ? "open" : ""}`}>
          <a href="#how-it-works" onClick={closeMenu}>
            How it works
          </a>
          <a href="#impact" onClick={closeMenu}>
            Our impact
          </a>
          <a href="#about" onClick={closeMenu}>
            About
          </a>

          <div className="mobile-nav-actions">
            <a href="/login" onClick={closeMenu}>
              Sign in
            </a>
            <a
              href="/register"
              className="mobile-nav-cta"
              onClick={closeMenu}
            >
              Get started <ArrowUpRight size={17} />
            </a>
          </div>
        </nav>

        <div className="nav-actions">
          <a href="/login" className="nav-signin">
            Sign in
          </a>
          <a href="/register" className="nav-cta">
            Get started <ArrowUpRight size={17} />
          </a>
        </div>

        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
      </div>
    </header>
  );
}
