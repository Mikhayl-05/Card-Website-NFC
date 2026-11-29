import React from 'react';
import backdropImg from '../assets/images/navy_aqua_backdrop_1795969515693.jpg';

export function GeometricBackdrop() {
  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      aria-hidden="true"
    >
      {/* Architectural glass backdrop texture */}
      <img
        src={backdropImg}
        alt=""
        className="h-full w-full object-cover opacity-30 mix-blend-screen"
        loading="eager"
        decoding="async"
      />

      {/* Navy foundation vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 85% 75% at 50% 35%, rgba(25, 31, 76, 0.45) 0%, rgba(18, 23, 59, 0.88) 70%, rgba(12, 16, 44, 0.98) 100%)',
        }}
      />

      {/* Ambient Navy-Aqua, Crimson, and Muted Gold washes */}
      <div
        className="absolute -left-28 -top-24 h-[420px] w-[420px] rounded-full opacity-30 blur-[110px]"
        style={{ background: '#367DA7' }}
      />
      <div
        className="absolute -right-24 top-1/4 h-[360px] w-[360px] rounded-full opacity-20 blur-[120px]"
        style={{ background: '#42D1E5' }}
      />
      <div
        className="absolute bottom-[-120px] left-1/3 h-[340px] w-[340px] rounded-full opacity-18 blur-[120px]"
        style={{ background: '#B0214F' }}
      />
      <div
        className="absolute bottom-12 right-1/4 h-[220px] w-[220px] rounded-full opacity-10 blur-[95px]"
        style={{ background: '#B7A762' }}
      />

      {/* Subtle geometric linework */}
      <svg
        className="absolute inset-0 h-full w-full opacity-[0.14]"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
        viewBox="0 0 1440 900"
        fill="none"
      >
        <defs>
          <linearGradient id="geom-aqua" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#42D1E5" stopOpacity="0.6" />
            <stop offset="50%" stopColor="#5B95B5" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#B7A762" stopOpacity="0.35" />
          </linearGradient>
        </defs>
        <circle cx="1160" cy="180" r="240" stroke="url(#geom-aqua)" strokeWidth="1" />
        <circle cx="1160" cy="180" r="150" stroke="#5B95B5" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="4 6" />
        <circle cx="220" cy="740" r="210" stroke="#367DA7" strokeOpacity="0.4" strokeWidth="1" />
        <line x1="0" y1="680" x2="920" y2="0" stroke="url(#geom-aqua)" strokeWidth="1" />
        <line x1="480" y1="900" x2="1440" y2="210" stroke="#5B95B5" strokeOpacity="0.25" strokeWidth="1" />
      </svg>
    </div>
  );
}
