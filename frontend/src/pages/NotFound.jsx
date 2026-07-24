import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-margin-mobile">
      <span className="material-symbols-outlined text-6xl text-primary-container mb-unit-md">
        diamond
      </span>
      <h1 className="font-display-lg-mobile text-5xl text-on-surface mb-unit-sm">404</h1>
      <p className="font-body-lg text-body-lg text-on-surface-variant mb-unit-lg">
        This page seems to have lost its shine. Let's get you back on track.
      </p>
      <Link to="/" className="shiny-gold-gradient text-white px-7 py-3 rounded-full font-label-md text-label-md">
        Back to Home
      </Link>
    </div>
  );
}
