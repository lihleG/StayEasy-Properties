import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import agent1 from '../assets/agent1.png';
import agent2 from '../assets/agent2.png';
import agent3 from '../assets/agent3.png';
import agent4 from '../assets/agent4.png';
import agent5 from '../assets/agent5.png';

const agentsData = [
  { name: 'Bongeka Twala', email: 'bongekatwala@stayeasy.com', image: agent1 },
  { name: 'Francois Steyn', email: 'francoissteyn@stayeasy.com', image: agent2 },
  { name: 'Natalie Swartz', email: 'natalieswartz@stayeasy.com', image: agent3 },
  { name: 'Vivian Reddy', email: 'vivianreddy@stayeasy.com', image: agent4 },
  { name: 'Martha Van Wyk', email: 'vanwyk@stayeasy.com', image: agent5 },
];

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const AVAILABLE = new Set(agentsData.map((agent) => agent.name[0].toUpperCase()));

const Agents = () => {
  const navigate = useNavigate();
  const [letter, setLetter] = useState(null); // null shows everyone

  const visibleAgents = letter
    ? agentsData.filter((agent) => agent.name[0].toUpperCase() === letter)
    : agentsData;

  const filterClass = (active) =>
    `min-w-[2rem] rounded px-2 py-1 transition ${
      active
        ? 'bg-blue-600 text-white'
        : 'hover:text-blue-600 disabled:text-gray-300 disabled:cursor-default'
    }`;

  return (
    <div className="bg-white text-gray-800 px-6 py-12">
      <div className="text-center mb-10">
        <p className="text-orange-500 text-sm font-semibold uppercase tracking-widest">Our Experts</p>
        <h1 className="text-3xl font-bold text-blue-600">Meet All Our Agents</h1>
      </div>

      <div
        role="group"
        aria-label="Filter agents by first name"
        className="flex justify-center mb-10 flex-wrap gap-1 text-sm font-medium text-gray-500"
      >
        <button type="button" aria-pressed={!letter} onClick={() => setLetter(null)} className={filterClass(!letter)}>
          All
        </button>
        {LETTERS.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={letter === item}
            disabled={!AVAILABLE.has(item)}
            onClick={() => setLetter(item)}
            className={filterClass(letter === item)}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap justify-center gap-8 max-w-6xl mx-auto">
        {visibleAgents.map((agent) => (
          <article
            key={agent.email}
            className="w-full sm:w-72 bg-gray-100 rounded-xl shadow-md p-6 flex flex-col items-center text-center transition duration-300 hover:-translate-y-1 hover:shadow-xl"
          >
            <img
              src={agent.image}
              alt={agent.name}
              className="w-28 h-28 rounded-full object-cover mb-4 ring-4 ring-white"
            />
            <h2 className="text-lg font-semibold text-blue-900">{agent.name}</h2>
            <a href={`mailto:${agent.email}`} className="text-gray-500 text-sm break-all hover:text-blue-600">
              {agent.email}
            </a>
            <button
              type="button"
              className="mt-4 px-4 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition"
              onClick={() => navigate('/PropertiesPage')}
            >
              View All Listings
            </button>
          </article>
        ))}
      </div>
    </div>
  );
};

export default Agents;
