import { Link } from 'react-router-dom';
import { ROUTES } from '../../config/constants';
export function NotFoundPage() {
  return (
    <main className="not-found">
      <span className="eyebrow">404 · NOT FOUND</span>
      <h1>
        This page wandered off<span className="title-period">.</span>
      </h1>
      <p>Let’s head back to your workspace.</p>
      <Link className="primary-button" to={ROUTES.dashboard}>
        Go to dashboard
      </Link>
    </main>
  );
}
