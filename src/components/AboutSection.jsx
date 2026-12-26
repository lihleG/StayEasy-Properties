import React, { useEffect, useRef, useState } from 'react';

// Move this to an environment variable before you deploy:
// Vite: import.meta.env.VITE_API_URL | Create React App: process.env.REACT_APP_API_URL
const API_URL = 'http://localhost:5000';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=80';

const FEATURES = [
  '24-hour dedicated client support',
  'Priority access to premium listings',
  'Immediate 24/7 emergency assistance',
];

const STATS = [
  { value: 'R3.7B+', label: 'Property value' },
  { value: '300+', label: 'Global properties' },
];

const priceFormatter = new Intl.NumberFormat('en-ZA', {
  style: 'currency',
  currency: 'ZAR',
  maximumFractionDigits: 0,
});

const formatPrice = (price) =>
  price != null && Number.isFinite(Number(price))
    ? priceFormatter.format(Number(price))
    : 'Price on request';

const PropertyCard = ({ property }) => {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <article className="group h-full overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-md transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="h-52 overflow-hidden bg-blue-50">
        {property.image && !imageFailed ? (
          <img
            src={property.image}
            alt={property.title}
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-gray-500">
            Photo coming soon
          </div>
        )}
      </div>
      <div className="p-5">
        <h4 className="text-lg font-bold text-gray-800">{property.title}</h4>
        <p className="mt-1 text-gray-600">{property.location}</p>
        <p className="mt-3 text-xl font-bold text-blue-400">{formatPrice(property.price)}</p>
      </div>
    </article>
  );
};

const AboutSection = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [search, setSearch] = useState({ status: 'idle', term: '', results: [] });
  const requestRef = useRef(null);
  const resultsRef = useRef(null);

  // Cancel any request still running if the component is removed
  useEffect(() => () => requestRef.current?.abort(), []);

  useEffect(() => {
    if (search.status === 'loading') {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [search.status]);

  const runSearch = async (rawTerm) => {
    const term = rawTerm.trim();

    // A newer search replaces the older one, so slow responses can't overwrite it
    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;

    setSearch({ status: 'loading', term, results: [] });

    try {
      const res = await fetch(
        `${API_URL}/api/properties?search=${encodeURIComponent(term)}`,
        { signal: controller.signal }
      );
      if (!res.ok) throw new Error(`Request failed with status ${res.status}`);

      const data = await res.json();
      if (!Array.isArray(data)) throw new Error('Unexpected response from server');

      if (!controller.signal.aborted) {
        setSearch({ status: 'success', term, results: data });
      }
    } catch (error) {
      if (controller.signal.aborted) return;
      console.error('Search failed:', error);
      setSearch({ status: 'error', term, results: [] });
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    runSearch(searchTerm);
  };

  const handleExplore = () => {
    setSearchTerm('');
    runSearch('');
  };

  const { status, term, results } = search;
  const isLoading = status === 'loading';

  return (
    <section className="bg-white px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <div className="mx-auto max-w-7xl">
        <header className="mb-12 text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-gray-500">
            About StayEasy
          </p>
          <h2 className="text-4xl font-bold text-blue-300 sm:text-5xl">Welcome To StayEasy</h2>
          <div className="mx-auto mt-4 h-1 w-16 rounded-full bg-blue-300" />
        </header>

        <div className="grid items-stretch gap-12 lg:grid-cols-2">
          <div className="flex flex-col justify-center">
            <p className="mb-8 text-lg leading-relaxed text-gray-600">
              StayEasy is a premier property platform based in South Africa, with a proven track
              record of excellence. We've facilitated property sales exceeding 3.7 billion rand in
              value and currently manage over 300 premium properties across the globe. Our
              commitment to quality service and innovative solutions makes us the trusted choice for
              buyers and sellers worldwide.
            </p>

            <ul className="mb-8 space-y-3">
              {FEATURES.map((feature) => (
                <li key={feature} className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-400"
                  >
                    →
                  </span>
                  <span className="text-gray-700">{feature}</span>
                </li>
              ))}
            </ul>

            <dl className="mb-8 grid grid-cols-2 gap-4">
              {STATS.map(({ value, label }) => (
                <div key={label} className="flex flex-col-reverse rounded-xl bg-blue-50 p-5">
                  <dt className="text-gray-600">{label}</dt>
                  <dd className="text-3xl font-bold text-blue-400">{value}</dd>
                </div>
              ))}
            </dl>

            <button
              type="button"
              onClick={handleExplore}
              className="self-start rounded-lg bg-blue-300 px-6 py-3 font-semibold text-gray-900 transition duration-300 hover:bg-blue-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2"
            >
              Explore Listings
            </button>
          </div>

          <div className="relative flex min-h-[460px] items-end overflow-hidden rounded-2xl bg-blue-50 p-4 shadow-xl sm:p-6">
            <img
              src={HERO_IMAGE}
              alt="Luxury StayEasy property"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />

            <form
              role="search"
              onSubmit={handleSubmit}
              className="relative w-full rounded-xl bg-white/95 p-6 shadow-lg"
            >
              <h3 className="mb-4 text-xl font-bold text-gray-800">Find Your Dream Home</h3>
              <label htmlFor="property-search" className="sr-only">
                Search by location
              </label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  id="property-search"
                  type="search"
                  placeholder="Search by location..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full min-w-0 flex-1 rounded-lg border border-gray-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-300"
                />
                <button
                  type="submit"
                  disabled={isLoading}
                  className="rounded-lg bg-blue-300 px-6 py-3 font-semibold text-gray-900 transition duration-300 hover:bg-blue-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60"
                >
                  {isLoading ? 'Searching…' : 'Search'}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Search results */}
        <div ref={resultsRef} className="scroll-mt-24">
          <p aria-live="polite" className={status === 'idle' ? 'sr-only' : 'mt-12 text-gray-600'}>
            {isLoading && 'Searching properties…'}
            {status === 'success' &&
              results.length > 0 &&
              `${results.length} ${results.length === 1 ? 'property' : 'properties'} found${
                term ? ` for "${term}"` : ''
              }`}
            {status === 'success' &&
              results.length === 0 &&
              (term
                ? `No properties found for "${term}". Try a nearby suburb or city.`
                : 'No properties are listed right now.')}
          </p>

          {status === 'error' && (
            <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-5">
              <p className="text-red-700">We couldn't load properties. Please try again.</p>
              <button
                type="button"
                onClick={() => runSearch(term)}
                className="mt-2 font-semibold text-red-700 underline"
              >
                Retry
              </button>
            </div>
          )}

          {isLoading && (
            <div aria-hidden="true" className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-80 animate-pulse rounded-2xl bg-blue-50" />
              ))}
            </div>
          )}

          {results.length > 0 && (
            <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((property) => (
                <li key={property._id}>
                  <PropertyCard property={property} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
