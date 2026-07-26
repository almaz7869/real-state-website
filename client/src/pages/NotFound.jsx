import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container empty-state" style={{ padding: '100px 24px' }}>
      <span className="stamp">404</span>
      <h2>This address doesn't exist</h2>
      <p>The page you're looking for may have been moved or removed.</p>
      <Link to="/" className="btn btn-primary">Back home</Link>
    </div>
  );
}
