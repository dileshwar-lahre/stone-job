const fs = require('fs');

const OUTPUT_FILE = 'datas.txt';

// USA, UK & Canada ke bade states/cities jahan se hazaron businesses milenge
const regions = [
  { name: 'Texas', country: 'US' },
  { name: 'Florida', country: 'US' },
  { name: 'California', country: 'US' },
  { name: 'Ohio', country: 'US' },
  { name: 'Greater London', country: 'UK' },
  { name: 'Toronto', country: 'CA' }
];

const seenEmails = new Set();
if (!fs.existsSync(OUTPUT_FILE)) {
  fs.writeFileSync(OUTPUT_FILE, 'Business_Name | Email | Phone | Category | Region | Website_Status\n', 'utf8');
} else {
  const existing = fs.readFileSync(OUTPUT_FILE, 'utf8');
  (existing.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/gi) || []).forEach(e => seenEmails.add(e.toLowerCase()));
}

async function fetchLeads() {
  for (const reg of regions) {
    console.log(`Fetching businesses from ${reg.name} (${reg.country})...`);

    const overpassQuery = `
      [out:json][timeout:60];
      area["name"="${reg.name}"]->.searchArea;
      (
        node["email"](area.searchArea);
        way["email"](area.searchArea);
        node["contact:email"](area.searchArea);
        way["contact:email"](area.searchArea);
      );
      out center tags 1500;
    `;

    try {
      const response = await fetch('https://overpass-api.de', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `data=${encodeURIComponent(overpassQuery)}`
      });

      if (!response.ok) {
        console.log(`Server busy for ${reg.name} (HTTP ${response.status}), moving to next...`);
        continue;
      }

      const data = await response.json();
      const elements = data.elements || [];
      let batchLines = '';

      for (const el of elements) {
        const tags = el.tags || {};
        const rawEmail = tags.email || tags['contact:email'] || '';
        const email = rawEmail.split(';').split(',').trim().toLowerCase();

        if (!email || !email.includes('@') || seenEmails.has(email)) continue;

        seenEmails.add(email);
        const bizName = (tags.name || 'Local Service Business').replace(/\|/g, '-').trim();
        const phone = (tags.phone || tags['contact:phone'] || 'N/A').replace(/\|/g, '-').trim();
        const category = tags.shop || tags.craft || tags.amenity || tags.office || 'Local Business';
        const website = tags.website || tags['contact:website'] || '';
        const siteStatus = website ? `Has Site (${website})` : 'NO WEBSITE';

        batchLines += `${bizName} | ${email} | ${phone} | ${category} | ${reg.name} (${reg.country}) | ${siteStatus}\n`;
      }

      if (batchLines) {
        fs.appendFileSync(OUTPUT_FILE, batchLines, 'utf8');
      }

      console.log(`Success! Total Unique Leads in datas.txt so far: ${seenEmails.size}`);
      await new Promise(r => setTimeout(r, 3000));

    } catch (err) {
      console.error(`Error on ${reg.name}:`, err.message);
    }
  }

  console.log(`\nDONE! Total ${seenEmails.size} real business leads saved in datas.txt`);
}

fetchLeads();
