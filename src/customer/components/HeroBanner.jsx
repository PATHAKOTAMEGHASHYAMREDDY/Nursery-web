import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';

const ROTATE_MS = 6000;

const DEFAULT_BANNER = {
  id: 'default',
  title: 'Welcome to GreenLeaf Nursery',
  subtitle: 'Bring nature home with our beautiful collection of plants',
  image_url: '/hero.jpg',
};

/** Home page banner. Shows every active banner, one after the other. */
const HeroBanner = ({ banners }) => {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const slides = banners.length > 0 ? banners : [DEFAULT_BANNER];
  const current = slides[index % slides.length];

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (slides.length < 2 || paused || reduceMotion) return undefined;
    const timer = setTimeout(() => setIndex((index + 1) % slides.length), ROTATE_MS);
    return () => clearTimeout(timer);
  }, [index, slides.length, paused]);

  return (
    <section
      className="relative bg-primary-800 bg-cover bg-center bg-no-repeat py-20 sm:py-28 md:py-36 lg:py-44"
      style={{ backgroundImage: `url("${current.image_url || DEFAULT_BANNER.image_url}")` }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Overlay for text visibility */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary-900/90 via-primary-900/60 to-primary-900/25"></div>

      {/* Content */}
      <div className="relative container mx-auto px-4 z-10">
        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 max-w-3xl text-white drop-shadow-lg leading-tight text-balance">
          {current.title}
        </h1>
        <p className="text-lg md:text-xl mb-8 text-white drop-shadow-md max-w-xl leading-relaxed">
          {current.subtitle}
        </p>
        <Link
          to="/products"
          className="inline-block bg-white text-primary-600 px-8 py-3.5 rounded-full font-semibold text-base sm:text-lg hover:bg-cream-100 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5"
        >
          Shop Now
        </Link>
      </div>

      {slides.length > 1 && (
        <div className="absolute bottom-2 inset-x-0 z-10 flex justify-center">
          {slides.map((slide, i) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show banner ${i + 1}`}
              aria-current={slide === current}
              className="p-3"
            >
              <span className={`block h-2.5 rounded-full transition-all ${slide === current ? 'w-7 bg-white' : 'w-2.5 bg-white/50'}`} />
            </button>
          ))}
        </div>
      )}
    </section>
  );
};

HeroBanner.propTypes = {
  banners: PropTypes.arrayOf(PropTypes.object).isRequired,
};

export default HeroBanner;
