-- Initial public identity and the six fixed pages. All values remain editable in the admin.

INSERT OR IGNORE INTO settings (key, value, updated_at) VALUES
  ('site.name', 'Lokesh Vangur', '2026-12-05T00:00:00.000Z'),
  ('site.tagline', 'Software builder', '2026-12-05T00:00:00.000Z'),
  ('site.description', 'Software builder working on products, writing and open source.', '2026-12-05T00:00:00.000Z'),
  ('site.email', 'vangur.lokesh@gmail.com', '2026-12-05T00:00:00.000Z'),
  ('site.email_public', 'false', '2026-12-05T00:00:00.000Z'),
  ('social.x', 'https://x.com/lokeshvangur', '2026-12-05T00:00:00.000Z'),
  ('social.linkedin', 'https://www.linkedin.com/in/lokesh-vangur/', '2026-12-05T00:00:00.000Z'),
  ('social.instagram', 'https://www.instagram.com/vangur99/', '2026-12-05T00:00:00.000Z'),
  ('social.github', 'https://github.com/lokeshvangur', '2026-12-05T00:00:00.000Z'),
  ('github.username', 'lokeshvangur', '2026-12-05T00:00:00.000Z'),
  ('ui.labels', '{}', '2026-12-05T00:00:00.000Z');

INSERT OR IGNORE INTO content (id, type, slug, title, status, sort_order, data, body, created_at, updated_at, published_at) VALUES
  (
    'page-home', 'page', 'home', 'Lokesh Vangur', 'published', 0,
    '{"eyebrow":"Introduction","deck":"Software builder.","intro":"I build software products and write about the process.","note":"","meta":["Founder / builder","Open source","Connect"]}',
    '{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"I build software products and write about the process: what works, what fails, and what I would do differently."}]}]}',
    '2026-12-05T00:00:00.000Z', '2026-12-05T00:00:00.000Z', '2026-12-05T00:00:00.000Z'
  ),
  (
    'page-products', 'page', 'products', 'Products', 'published', 1,
    '{"eyebrow":"Work","deck":"Software products, apps and agents.","note":"Products will appear here as they ship.","meta":["Apps","SaaS","AI agents"]}',
    '{"type":"doc","content":[]}',
    '2026-12-05T00:00:00.000Z', '2026-12-05T00:00:00.000Z', '2026-12-05T00:00:00.000Z'
  ),
  (
    'page-research', 'page', 'research', 'Research', 'published', 2,
    '{"eyebrow":"Writing","deck":"Notes on software, taken apart.","note":"Reverse engineering, case studies and essays.","meta":["Reverse engineering","Case studies","Essays"]}',
    '{"type":"doc","content":[]}',
    '2026-12-05T00:00:00.000Z', '2026-12-05T00:00:00.000Z', '2026-12-05T00:00:00.000Z'
  ),
  (
    'page-experience', 'page', 'experience', 'Experience', 'published', 3,
    '{"eyebrow":"Record","deck":"Building software, and writing down what worked and what did not.","note":"Founder and software builder.","meta":["Founder / builder","Failures included"]}',
    '{"type":"doc","content":[]}',
    '2026-12-05T00:00:00.000Z', '2026-12-05T00:00:00.000Z', '2026-12-05T00:00:00.000Z'
  ),
  (
    'page-connect', 'page', 'connect', 'Connect', 'published', 4,
    '{"eyebrow":"Contact","deck":"A direct line, and the people around it.","note":"Friends, people I have worked with, and communities worth knowing.","meta":["Social","People","Communities"]}',
    '{"type":"doc","content":[]}',
    '2026-12-05T00:00:00.000Z', '2026-12-05T00:00:00.000Z', '2026-12-05T00:00:00.000Z'
  ),
  (
    'page-open-source', 'page', 'open-source', 'Open source', 'published', 5,
    '{"eyebrow":"Code","deck":"Code shared openly, and the trail of contributions around it.","note":"","meta":["Repositories","Contributions"]}',
    '{"type":"doc","content":[]}',
    '2026-12-05T00:00:00.000Z', '2026-12-05T00:00:00.000Z', '2026-12-05T00:00:00.000Z'
  );
