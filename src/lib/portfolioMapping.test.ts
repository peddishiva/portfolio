import test from 'node:test';
import assert from 'node:assert/strict';
import { portfolioData } from '../data/portfolioData';
import {
  applyPortfolioRowsToData,
  safeHttpUrl,
  splitBioParagraphs,
  splitProfileName,
} from './portfolioMapping';

test('safeHttpUrl allows http/https and rejects javascript/data schemes', () => {
  assert.equal(safeHttpUrl('https://github.com/peddishiva', 'fallback'), 'https://github.com/peddishiva');
  assert.equal(safeHttpUrl('http://example.com', 'fallback'), 'http://example.com/');
  assert.equal(safeHttpUrl('javascript:alert(1)', 'fallback'), 'fallback');
  assert.equal(safeHttpUrl('data:text/html,<script>alert(1)</script>', 'fallback'), 'fallback');
  assert.equal(safeHttpUrl('', 'fallback'), 'fallback');
});

test('splitProfileName avoids duplicate surname when full name is entered', () => {
  const full = splitProfileName('Shiva Peddi', 'SHIVA', 'PEDDI');
  assert.equal(full.name, 'Shiva');
  assert.equal(full.surname, 'Peddi');
  assert.equal(full.fullName, 'Shiva Peddi');
  assert.equal(full.monogram, 'SP');

  const singleDefault = splitProfileName('SHIVA', 'SHIVA', 'PEDDI');
  assert.equal(singleDefault.name, 'SHIVA');
  assert.equal(singleDefault.surname, 'PEDDI');

  const singleOther = splitProfileName('Alex', 'SHIVA', 'PEDDI');
  assert.equal(singleOther.name, 'Alex');
  assert.equal(singleOther.surname, '');
});

test('splitBioParagraphs splits blank-line separated paragraphs cleanly', () => {
  const paras = splitBioParagraphs('First paragraph.\n\nSecond paragraph.', ['Fallback']);
  assert.deepEqual(paras, ['First paragraph.', 'Second paragraph.']);
  assert.deepEqual(splitBioParagraphs('   ', ['Fallback']), ['Fallback']);
});

test('applyPortfolioRowsToData syncs profile, achievements, and secondary leadership to desktop windows', () => {
  const mapped = applyPortfolioRowsToData(portfolioData, {
    profile: {
      name: 'Shiva Peddi',
      email: 'updated@example.com',
      location: 'Bengaluru, India',
      github_url: 'javascript:alert(1)',
      linkedin_url: 'https://linkedin.com/in/updated',
      headline: 'Updated Desktop Tagline',
      bio: 'Bio line one.\n\nBio line two.',
      availability: 'Open to Internships',
    },
    achievements: [
      {
        title: 'Cloud Innovator Award',
        organization: 'Google Cloud',
        year: '2026',
        description: 'Top cohort recognition.',
      },
    ],
    leadership: [
      {
        role: 'GDGoC Lead',
        organization: 'CMRIT',
        description: 'Led campus workshops.',
        responsibilities: ['Mentored 20+ teams'],
      },
      {
        role: 'Hackathon Finalist',
        organization: 'KLH University',
        period: 'OCT 2025',
        description: 'Built Smart AI Recruiter in 24 hours.',
      },
    ],
  });

  assert.equal(mapped.personal.name, 'Shiva');
  assert.equal(mapped.personal.surname, 'Peddi');
  assert.equal(mapped.personal.metaLocation, 'BENGALURU · 2027');
  assert.equal(mapped.about.location, 'Bengaluru, India');
  assert.deepEqual(mapped.about.bio, ['Bio line one.', 'Bio line two.']);
  assert.equal(mapped.contact.email, 'updated@example.com');
  assert.equal(mapped.personal.github, portfolioData.personal.github);
  assert.equal(mapped.personal.linkedin, 'https://linkedin.com/in/updated');

  assert.equal(mapped.signals.legendTier.title, 'Cloud Innovator Award');
  assert.equal(mapped.signals.legendTier.cohort, '2026');
  assert.equal(mapped.signals.legendTier.description, 'Top cohort recognition.');

  assert.equal(mapped.community.leadTitle, 'GDGoC Lead');
  assert.deepEqual(mapped.community.accomplishments, ['Mentored 20+ teams']);
  assert.equal(mapped.community.hackathonHighlight.title, 'Hackathon Finalist');
  assert.equal(mapped.community.hackathonHighlight.date, 'OCT 2025');
});
