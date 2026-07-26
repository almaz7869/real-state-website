import { useNavigate } from 'react-router-dom';
import SearchFilters from '../components/SearchFilters';
import './Home.css';

export default function Home() {
  const navigate = useNavigate();

  function handleSearch(criteria) {
    const params = new URLSearchParams();
    Object.entries(criteria).forEach(([k, v]) => { if (v !== '') params.set(k, v); });
    navigate(`/listings?${params.toString()}`);
  }

  return (
    <div className="home">
      <section className="home-hero">
        <div className="container home-hero-inner">
          <span className="stamp">Est. listings, surveyed daily</span>
          <h1>Every address<br />tells a survey.</h1>
          <p className="home-hero-sub">
            Search verified listings by location, price, and specification —
            then take the walkthrough on your own schedule.
          </p>
          <div className="home-hero-search">
            <SearchFilters onSearch={handleSearch} />
          </div>
        </div>
      </section>

      <section className="home-stats container">
        <div className="home-stat">
          <span className="price">2,400+</span>
          <p>Active listings across the network</p>
        </div>
        <div className="home-stat">
          <span className="price">180</span>
          <p>Verified agents on the ground</p>
        </div>
        <div className="home-stat">
          <span className="price">24h</span>
          <p>Median time to first agent response</p>
        </div>
      </section>
    </div>
  );
}
