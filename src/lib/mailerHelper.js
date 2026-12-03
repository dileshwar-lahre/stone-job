import clientPromise from '@/lib/mongodb';

export const DB_NAME = 'stonenox_outreach';

export const DEFAULT_TEMPLATES = [
  {
    subject: '{Quick question|Hello} about {{business_name}}',
    body: '{Hi|Hello|Hey} {{business_name}} team,\n\nI came across your page on Facebook—great {{category}} work in {{region}}. I noticed you do not have a website linked yet, so local Google searches are going to competitors.\n\nI would love to build a working website preview for you with zero upfront cost. Want me to put one together this week?\n\nBest,\n{{sender_name}}\n\n(If you prefer no further emails, just reply "no" and I will remove you right away.)'
  },
  {
    subject: 'Website idea for {{business_name}} in {{region}}',
    body: '{Hi|Hey} there,\n\nSaw your recent post on Facebook for {{business_name}}. Since you do not have a website live right now, I wanted to offer to build a clean, mobile-friendly site preview for free before you pay anything.\n\nIf you like it, we include 1 full year of maintenance free. Open to seeing a quick preview?\n\nThanks,\n{{sender_name}}\n\n(If you prefer no further emails, just reply "no" and I will remove you right away.)'
  },
  {
    subject: '{{business_name}} - quick question',
    body: '{Hello|Hi} there,\n\nAre you currently taking on more {{category}} jobs in {{region}}? I noticed {{business_name}} only has a Facebook page right now.\n\nI build fast lead-generating websites for local businesses with $0 upfront—you only pay after seeing the live preview. Mind if I send over a rough idea?\n\nBest,\n{{sender_name}}\n\n(If you prefer no further emails, just reply "no" and I will remove you right away.)'
  },
  {
    subject: 'Free website preview for {{business_name}}?',
    body: '{Hi|Hey} there,\n\nI found {{business_name}} while looking at local {{category}} pages in {{region}}. You have solid work, but no website linked.\n\nI would be happy to build a working homepage preview for {{business_name}} at zero upfront cost. Would you like to take a look if I make one?\n\nCheers,\n{{sender_name}}\n\n(If you prefer no further emails, just reply "no" and I will remove you right away.)'
  },
  {
    subject: 'Question for {{business_name}}',
    body: '{Hi|Hello} there,\n\nQuick question—have you thought about getting a proper website for {{business_name}} so people in {{region}} searching Google for {{category}} find you first?\n\nI can build the preview first with zero deposit and 1 year of free maintenance. Want me to share how it would look?\n\nBest,\n{{sender_name}}\n\n(If you prefer no further emails, just reply "no" and I will remove you right away.)'
  },
  {
    subject: 'Saw {{business_name}} on Facebook',
    body: '{Hey|Hi} there,\n\nJust saw your Facebook post for {{business_name}}. Really clean {{category}} work!\n\nI help local businesses in {{region}} get a modern website without any upfront risk—I build the preview first, and you only move forward if you love it. Can I send you a quick mockup?\n\nThanks,\n{{sender_name}}\n\n(If you prefer no further emails, just reply "no" and I will remove you right away.)'
  },
  {
    subject: 'Helping {{business_name}} get Google leads',
    body: '{Hi|Hello} there,\n\nMost homeowners in {{region}} searching for {{category}} check Google before Facebook. Since {{business_name}} does not have a site yet, I would love to build a working preview for you at $0 upfront.\n\nIncludes 1 year of free updates and hosting support. Interested in seeing a preview?\n\nBest,\n{{sender_name}}\n\n(If you prefer no further emails, just reply "no" and I will remove you right away.)'
  },
  {
    subject: 'No-upfront website for {{business_name}}',
    body: '{Hi|Hey} there,\n\nI noticed {{business_name}} is active on Facebook in {{region}} but missing a website. I specialize in simple, high-converting sites for {{category}} businesses.\n\nZero upfront payment—I build the preview in 72 hours so you can see it live first. Should I put one together for you?\n\nRegards,\n{{sender_name}}\n\n(If you prefer no further emails, just reply "no" and I will remove you right away.)'
  },
  {
    subject: 'Quick thought for {{business_name}}',
    body: '{Hello|Hi} there,\n\nLoved your recent updates on Facebook for {{business_name}}. A clean website paired with your FB page could bring in steady {{category}} calls across {{region}}.\n\nI offer a zero-upfront build with 1 full year of free maintenance. Want me to make a quick free preview for you?\n\nBest,\n{{sender_name}}\n\n(If you prefer no further emails, just reply "no" and I will remove you right away.)'
  },
  {
    subject: '{{category}} website for {{business_name}}',
    body: '{Hi|Hey} there,\n\nI was checking out {{business_name}} on Facebook and noticed you do not have a website yet. I would love to build a working preview for your {{category}} business in {{region}} with zero upfront cost.\n\nIf you love it, we launch it with 1 year maintenance free. Want me to send over a quick preview?\n\nThanks,\n{{sender_name}}\n\n(If you prefer no further emails, just reply "no" and I will remove you right away.)'
  }
];

export async function getDB() {
  const client = await clientPromise;
  const db = client.db(DB_NAME);
  await db.collection('lead').createIndex({ gmail: 1 }, { unique: true });
  await db.collection('mailboxes').createIndex({ email: 1 }, { unique: true });
  return db;
}

export async function getOrCreateSettings(db) {
  let cfg = await db.collection('settings').findOne({ _id: 'main' });
  if (!cfg) {
    cfg = {
      _id: 'main',
      is_running: false,
      start_time: '17:00',
      end_time: '23:00',
      daily_limit_per_box: 14,
      template_index: 0,
      templates: DEFAULT_TEMPLATES
    };
    await db.collection('settings').insertOne(cfg);
  }
  return cfg;
}
