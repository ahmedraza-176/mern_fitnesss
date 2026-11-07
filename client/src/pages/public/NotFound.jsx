import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section className="page-hero"><div className="container">
      <span className="eyebrow"><span className="eyebrow-dot" />404</span>
      <h1>Page not found.</h1>
      <p>The page you are looking for does not exist or may have moved.</p>
      <Link to="/" className="button button-dark">Back to home</Link>
    </div></section>
  );
}
