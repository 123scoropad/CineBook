
import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Clapperboard,
  Ticket,
  ChevronRight,
  Play,
  Star,
  Menu,
  X,
  Film,
  User,
  LogOut,
  Lock,
  Mail,
  UserPlus,
} from 'lucide-react';

import {
  registerUser,
  loginUser,
  saveAuth,
  getCurrentUser,
  logoutUser,
} from '../services/authService';

import BookingPanel from './components/BookingPanel';
import './App.css';

const genres = ['All', 'Action', 'Drama', 'Sci-Fi', 'Thriller'];

function formatDuration(duration) {
  if (!duration) return 'N/A';

  const minutes = Number(duration);

  if (Number.isNaN(minutes)) return duration;

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  return hours > 0
    ? `${hours}h ${remainingMinutes}m`
    : `${remainingMinutes}m`;
}

function App() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedGenre, setSelectedGenre] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [user, setUser] = useState(() => getCurrentUser());
  const [authMode, setAuthMode] = useState(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');

  const [authForm, setAuthForm] = useState({
    FullName: '',
    Email: '',
    Password: '',
  });

  useEffect(() => {
    const loadMovies = async () => {
      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/movies`
        );

        if (!response.ok) {
          throw new Error('Could not load movies from the server');
        }

        const data = await response.json();
        setMovies(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message || 'Something went wrong');
      } finally {
        setLoading(false);
      }
    };

    loadMovies();
  }, []);

  const filteredMovies = useMemo(() => {
    return movies.filter((movie) => {
      const title = movie.Title || '';
      const genre = movie.Genre || '';

      const matchesGenre =
        selectedGenre === 'All' ||
        genre.toLowerCase() === selectedGenre.toLowerCase();

      const matchesSearch = title
        .toLowerCase()
        .includes(searchQuery.toLowerCase());

      return matchesGenre && matchesSearch;
    });
  }, [movies, selectedGenre, searchQuery]);

  const featuredMovie =
    movies.find((movie) =>
      (movie.Title || '').toLowerCase().includes('dune')
    ) || movies[0];

  const getPoster = (movie) =>
    movie?.PosterURL ||
    'https://placehold.co/500x750/171717/d4af37?text=CineBook';

  const getYear = (movie) => {
    if (!movie?.ReleaseDate) return 'N/A';

    const date = new Date(movie.ReleaseDate);

    return Number.isNaN(date.getTime())
      ? 'N/A'
      : date.getFullYear();
  };

  const getRating = (movie) =>
    movie?.Rating != null ? Number(movie.Rating).toFixed(1) : 'N/A';

  const getDuration = (movie) => formatDuration(movie?.Duration);

  const openAuth = (mode) => {
    setAuthMode(mode);
    setAuthError('');
    setAuthSuccess('');

    setAuthForm({
      FullName: '',
      Email: '',
      Password: '',
    });

    setMobileMenuOpen(false);
  };

  const closeAuth = () => {
    setAuthMode(null);
    setAuthError('');
    setAuthSuccess('');
  };

  const handleAuthChange = (e) => {
    const { name, value } = e.target;

    setAuthForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();

    setAuthLoading(true);
    setAuthError('');
    setAuthSuccess('');

    try {
      let result;

      if (authMode === 'register') {
        result = await registerUser(authForm);
      } else {
        result = await loginUser({
          Email: authForm.Email,
          Password: authForm.Password,
        });
      }

      saveAuth(result);
      setUser(result.user);
      setAuthSuccess(result.message);

      setTimeout(() => {
        closeAuth();
      }, 800);
    } catch (err) {
      setAuthError(err.message || 'Something went wrong');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    logoutUser();
    setUser(null);
  };

  return (
    <div className="app">
      <nav className="navbar">
        <div className="nav-container">
          <a href="#home" className="logo">
            <Clapperboard size={27} />
            <span>
              CINE<span className="gold">BOOK</span>
            </span>
          </a>

          <div className={`nav-links ${mobileMenuOpen ? 'active' : ''}`}>
            <a href="#home" onClick={() => setMobileMenuOpen(false)}>
              Home
            </a>
            <a href="#movies" onClick={() => setMobileMenuOpen(false)}>
              Movies
            </a>
            <a href="#about" onClick={() => setMobileMenuOpen(false)}>
              About
            </a>
          </div>

          <div className="nav-actions">
            {user ? (
              <>
                <span className="nav-user">
                  <User size={16} />
                  {user.FullName}
                </span>

                <button className="btn-signin" onClick={handleLogout}>
                  <LogOut size={15} />
                  Logout
                </button>
              </>
            ) : (
              <>
                <button
                  className="btn-signin"
                  onClick={() => openAuth('login')}
                >
                  Sign in
                </button>

                <button
                  className="btn-primary"
                  onClick={() => openAuth('register')}
                >
                  Get started
                </button>
              </>
            )}
          </div>

          <button
            className="mobile-menu-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </nav>

      <main>
        <section className="hero" id="home">
          <div className="hero-overlay"></div>

          {featuredMovie && (
            <div
              className="hero-background"
              style={{
                backgroundImage: `url(${getPoster(featuredMovie)})`,
              }}
            />
          )}

          <div className="hero-content">
            <div className="hero-badge">
              <span className="badge-dot"></span>
              YOUR CINEMA EXPERIENCE
            </div>

            <h1>
              Movies that move
              <br />
              <span className="gold">you.</span>
            </h1>

            <p className="hero-description">
              Discover the latest blockbusters, explore your favorite films
              and book your next unforgettable cinema experience.
            </p>

            <div className="hero-buttons">
              <a href="#movies" className="btn-primary btn-large">
                Explore movies <ChevronRight size={18} />
              </a>

              <button
                className="btn-outline btn-large"
                onClick={() =>
                  featuredMovie && setSelectedMovie(featuredMovie)
                }
              >
                <Play size={17} /> Featured movie
              </button>
            </div>

            <div className="hero-stats">
              <div>
                <strong>{movies.length}+</strong>
                <span>Movies</span>
              </div>

              <div className="stat-divider"></div>

              <div>
                <strong>HD</strong>
                <span>Experience</span>
              </div>

              <div className="stat-divider"></div>

              <div>
                <strong>24/7</strong>
                <span>Booking</span>
              </div>
            </div>
          </div>
        </section>

        <section className="movies-section" id="movies">
          <div className="section-header">
            <div>
              <div className="section-eyebrow">
                DISCOVER YOUR NEXT FILM
              </div>

              <h2>
                Now showing<span className="gold">.</span>
              </h2>

              <p className="section-description">
                Find something worth watching.
              </p>
            </div>

            <div className="search-box">
              <Search size={19} />

              <input
                type="text"
                placeholder="Search movies..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />

              {searchQuery && (
                <button
                  className="search-clear"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </div>

          <div className="genre-filters">
            {genres.map((genre) => (
              <button
                key={genre}
                className={`genre-btn ${
                  selectedGenre === genre ? 'active' : ''
                }`}
                onClick={() => setSelectedGenre(genre)}
              >
                {genre}
              </button>
            ))}
          </div>

          {loading && (
            <div className="api-message">
              Loading movies...
            </div>
          )}

          {error && (
            <div className="api-error">
              <Film size={25} />
              <p>{error}</p>
              <span>
                Check whether the backend is running and try again.
              </span>
            </div>
          )}

          {!loading && !error && filteredMovies.length > 0 && (
            <div className="movies-grid">
              {filteredMovies.map((movie) => (
                <article
                  className="movie-card"
                  key={movie.MovieID}
                  onClick={() => setSelectedMovie(movie)}
                >
                  <div className="movie-poster">
                    <img
                      src={getPoster(movie)}
                      alt={movie.Title || 'Movie poster'}
                      onError={(e) => {
                        e.currentTarget.src =
                          'https://placehold.co/500x750/171717/d4af37?text=CineBook';
                      }}
                    />

                    <div className="poster-overlay">
                      <button className="poster-play">
                        <Play size={22} fill="currentColor" />
                      </button>
                    </div>

                    <div className="movie-rating">
                      <Star size={13} fill="currentColor" />
                      {getRating(movie)}
                    </div>
                  </div>

                  <div className="movie-info">
                    <div className="movie-meta">
                      <span>{movie.Genre || 'Uncategorized'}</span>
                      <span>{getYear(movie)}</span>
                    </div>

                    <h3>{movie.Title}</h3>

                    <div className="movie-bottom">
                      <span className="movie-duration">
                        {getDuration(movie)}
                      </span>

                      <button
                        className="movie-book-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedMovie(movie);
                        }}
                      >
                        <Ticket size={15} />
                        Book
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {!loading && !error && filteredMovies.length === 0 && (
            <div className="empty-state">
              <Film size={35} />
              <h3>No movies found</h3>
              <p>
                Try another search or select a different genre.
              </p>

              <button
                className="btn-primary"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedGenre('All');
                }}
              >
                Clear filters
              </button>
            </div>
          )}
        </section>

        <section className="booking-banner">
          <div className="booking-icon">
            <Ticket size={35} />
          </div>

          <div className="booking-text">
            <div className="section-eyebrow">
              YOUR NEXT MOVIE NIGHT
            </div>

            <h2>Ready for the big screen?</h2>

            <p>
              Discover movies and get ready for your next cinema experience.
            </p>
          </div>

          <a href="#movies" className="btn-primary btn-large">
            Browse movies <ChevronRight size={18} />
          </a>
        </section>
      </main>

      <footer className="footer" id="about">
        <div className="footer-content">
          <a href="#home" className="logo">
            <Clapperboard size={25} />
            <span>
              CINE<span className="gold">BOOK</span>
            </span>
          </a>

          <p>Your cinema experience, reimagined.</p>

          <span className="footer-copyright">
            © {new Date().getFullYear()} CineBook. All rights reserved.
          </span>
        </div>
      </footer>

      {selectedMovie && (
        <div
          className="modal-backdrop"
          onClick={() => setSelectedMovie(null)}
        >
          <div
            className="movie-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setSelectedMovie(null)}
              aria-label="Close modal"
            >
              <X size={22} />
            </button>

            <img
              className="modal-poster"
              src={getPoster(selectedMovie)}
              alt={selectedMovie.Title || 'Movie poster'}
              onError={(e) => {
                e.currentTarget.src =
                  'https://placehold.co/500x750/171717/d4af37?text=CineBook';
              }}
            />

            <div className="modal-content">
              <div className="section-eyebrow">
                MOVIE DETAILS
              </div>

              <h2>{selectedMovie.Title}</h2>

              <div className="modal-meta">
                <span>{selectedMovie.Genre || 'Uncategorized'}</span>
                <span>{getYear(selectedMovie)}</span>
                <span>{getDuration(selectedMovie)}</span>
                <span>
                  <Star size={14} fill="currentColor" />
                  {getRating(selectedMovie)}
                </span>
              </div>

              <p>
                {selectedMovie.Description ||
                  'Discover this movie and get ready for an unforgettable cinema experience.'}
              </p>

              <BookingPanel
                movie={selectedMovie}
                user={user}
                onLogin={() => {
                  setSelectedMovie(null);
                  openAuth('login');
                }}
              />
            </div>
          </div>
        </div>
      )}

      {authMode && (
        <div className="auth-backdrop" onClick={closeAuth}>
          <div
            className="auth-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="auth-close"
              onClick={closeAuth}
              aria-label="Close authentication"
            >
              <X size={22} />
            </button>

            <div className="auth-logo">
              <Clapperboard size={32} />
            </div>

            <div className="section-eyebrow">
              WELCOME TO CINEBOOK
            </div>

            <h2>
              {authMode === 'login'
                ? 'Welcome back.'
                : 'Create your account.'}
            </h2>

            <p className="auth-description">
              {authMode === 'login'
                ? 'Sign in to continue your cinema experience.'
                : 'Join CineBook and get ready for your next movie night.'}
            </p>

            <form onSubmit={handleAuthSubmit} className="auth-form">
              {authMode === 'register' && (
                <label className="auth-field">
                  <span>Full name</span>

                  <div className="auth-input-wrapper">
                    <User size={18} />

                    <input
                      type="text"
                      name="FullName"
                      placeholder="Your full name"
                      value={authForm.FullName}
                      onChange={handleAuthChange}
                      required
                      maxLength={255}
                    />
                  </div>
                </label>
              )}

              <label className="auth-field">
                <span>Email address</span>

                <div className="auth-input-wrapper">
                  <Mail size={18} />

                  <input
                    type="email"
                    name="Email"
                    placeholder="you@example.com"
                    value={authForm.Email}
                    onChange={handleAuthChange}
                    required
                  />
                </div>
              </label>

              <label className="auth-field">
                <span>Password</span>

                <div className="auth-input-wrapper">
                  <Lock size={18} />

                  <input
                    type="password"
                    name="Password"
                    placeholder="Enter your password"
                    value={authForm.Password}
                    onChange={handleAuthChange}
                    required
                    minLength={6}
                  />
                </div>
              </label>

              {authError && (
                <div className="auth-error">{authError}</div>
              )}

              {authSuccess && (
                <div className="auth-success">{authSuccess}</div>
              )}

              <button
                type="submit"
                className="btn-primary auth-submit"
                disabled={authLoading}
              >
                {authLoading
                  ? 'Please wait...'
                  : authMode === 'login'
                    ? 'Sign in'
                    : 'Create account'}

                {authMode === 'register' && (
                  <UserPlus size={17} />
                )}
              </button>
            </form>

            <div className="auth-switch">
              {authMode === 'login'
                ? "Don't have an account?"
                : 'Already have an account?'}

              <button
                type="button"
                onClick={() =>
                  openAuth(authMode === 'login' ? 'register' : 'login')
                }
              >
                {authMode === 'login' ? 'Register' : 'Sign in'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
