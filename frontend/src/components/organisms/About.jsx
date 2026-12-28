import React from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import useAbout from '../../hooks/useAbout';
import CountUp from '../atoms/CountUp';
import Reveal from '../atoms/Reveal';

const About = () => {
  const { data } = usePortfolio();
  const profile = data?.profile;
  const about = useAbout();

  const pillars = about.pillars || [];
  const yearsExp = about.years_exp;
  const projectCount = data?.projects?.length ?? 0;
  const focusArea = about.focus_area || 'Android · Kotlin';
  const location = about.location || profile?.location || 'India';

  return (
    <section id="about" className="section-padding container">
      <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.35em', marginBottom: '0.5rem' }}>
          {about.tagline || 'Who I Am'}
        </p>
        <h2 style={{ fontFamily: 'Comfortaa, cursive', fontWeight: '700', color: '#fff', fontSize: 'clamp(2rem, 5vw, 3rem)', margin: 0 }}>
          About Me
        </h2>
      </div>

      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '2rem',
        maxWidth: '1000px',
        margin: '0 auto'
      }}>
        {/* Top Row: Location & Stats */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem' }}>
          {/* Location Hover Card (India representation) */}
          <div
            className="glass hover-lift"
            style={{
              flex: '1 1 300px',
              padding: '2.5rem',
              borderRadius: '24px',
              position: 'relative',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              textAlign: 'center',
              minHeight: '250px'
            }}
          >
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🇮🇳</div>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{location}</h3>
            <p style={{ fontFamily: 'JetBrains Mono', color: 'var(--accent-saffron)', fontSize: '0.9rem' }}>
              IST · UTC+05:30
            </p>
          </div>

          {/* Impact Stats Card */}
          <div
            className="glass hover-lift"
            style={{
              flex: '1 1 300px',
              padding: '2.5rem',
              borderRadius: '24px',
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              minHeight: '250px'
            }}
          >
            <div style={{ display: 'flex', gap: '2rem', width: '100%', justifyContent: 'center' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '3rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>
                  <CountUp value={yearsExp} />
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px', marginTop: '5px' }}>Years Exp</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '3rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>
                  <CountUp value={projectCount} />
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px', marginTop: '5px' }}>Projects Listed</div>
              </div>
            </div>
            <div style={{ marginTop: '25px', fontSize: '0.95rem', color: 'var(--accent-saffron)', fontFamily: 'JetBrains Mono', textAlign: 'center', background: 'rgba(255,106,0,0.1)', padding: '8px 15px', borderRadius: '20px' }}>
              🚀 {focusArea}
            </div>
          </div>
        </div>

        {/* Bio Card */}
        <div
          className="glass"
          style={{
            padding: '2.5rem',
            borderRadius: '24px',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center'
          }}
        >
          <p style={{ fontSize: '1.15rem', color: 'var(--text-secondary)', lineHeight: '1.8' }}>
            {profile?.bio || "I'm a Senior Android Developer with over 7 years of experience building scalable, high-performance mobile applications. I care deeply about clean architecture, modern Android components, and delivering user-centric products."}
          </p>
          <p style={{ fontSize: '1.15rem', color: 'var(--text-secondary)', lineHeight: '1.8', marginTop: '1rem' }}>
            I’m Raj Vaibhav Rai (राज वैभव राय). My experience is in Android engineering and feature delivery. I am also open to technical project delivery and product management opportunities as a career transition.
          </p>
          <p style={{ color: 'var(--text-secondary)', lineHeight: '1.8' }}>
            <a href="https://github.com/rvrai">GitHub</a> · <a href="https://in.linkedin.com/in/rvrai">LinkedIn</a>
          </p>
        </div>
      </div>

      {/* The Three Pillars */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '2rem',
        maxWidth: '1000px',
        margin: '2rem auto 0 auto'
      }}>
        {pillars.map((pillar, idx) => (
          <Reveal
            key={idx}
            delay={0.2 + (idx * 0.1)}
            whileHover={{ scale: 1.03, y: -4 }}
            className="glass hover-lift"
            style={{
              padding: '2rem',
              borderRadius: '20px',
              textAlign: 'left'
            }}
          >
            <h4 style={{ color: 'var(--accent-primary)', fontSize: '1.2rem', margin: '0 0 1rem 0', fontFamily: 'JetBrains Mono' }}>
              {pillar.title}
            </h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.6', margin: 0 }}>
              {pillar.desc}
            </p>
          </Reveal>
        ))}
      </div>
    </section>
  );
};

export default About;
