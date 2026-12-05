import { ArrowUpRight } from "lucide-react";

export default function Footer() {
  return (
    <footer className="footer" id="impact">
      <div className="footer-main">
        <div>
          <a className="brand footer-brand" href="#">
            <span className="brand-mark">C</span>
            <span>Civic<span className="brand-light">Track</span></span>
          </a>
          <p>Better communities begin with people who care.</p>
        </div>

        <div className="footer-right">
          <span className="eyebrow">HAVE SOMETHING TO REPORT?</span>
          <a href="/register">
            Make your voice count <ArrowUpRight size={17} />
          </a>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© 2026 CivicTrack. A civic-tech project.</span>
        <span>Built for better neighbourhoods.</span>
      </div>
    </footer>
  );
}