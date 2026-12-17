const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const read = file => readFileSync(file, 'utf8');

function appointments(file) {
  const links = Array.from(read(file).matchAll(/href="(iletisim\.html(?:\?[^"]*)?#randevu)"/g),
    m => new URL(m[1].replaceAll('&amp;', '&'), 'https://drbeyazesyaservisi.com/').searchParams);
  assert.ok(links.length > 0, file);
  return links;
}

test('District and appliance links preserve their selection without guessing the neighbourhood', () => {
  const devices = {'camasir-makinesi':'Çamaşır makinesi', 'bulasik-makinesi':'Bulaşık makinesi', buzdolabi:'Buzdolabı', klima:'Klima', kombi:'Kombi'};
  for (const district of ['Pendik','Tuzla','Kartal']) {
    const slug = district.toLowerCase();
    for (const params of appointments(slug + '-beyaz-esya-servisi.html')) {
      assert.equal(params.get('ilce'), district);
      assert.notEqual(params.get('mahalle'), district);
    }
    if (district === 'Pendik') continue;
    for (const [key, label] of Object.entries(devices)) {
      const links = appointments(slug + '-' + key + '-servisi.html');
      assert.ok(links.some(p => !p.has('mahalle')));
      for (const params of links) {
        assert.equal(params.get('ilce'), district);
        assert.equal(params.get('cihaz'), label);
      }
    }
  }
});

test('Coastal Pendik and Aydınlı service shortcuts carry the right fields', () => {
  for (const [slug, name] of [['bati','Batı'],['dogu','Doğu'],['sapanbaglari','Sapanbağları']]) {
    const washer = slug === 'bati';
    for (const params of appointments(slug + (washer ? '-camasir-makinesi-servisi.html' : '-buzdolabi-servisi.html'))) {
      assert.equal(params.get('ilce'), 'Pendik');
      assert.equal(params.get('mahalle'), name);
      assert.equal(params.get('cihaz'), washer ? 'Çamaşır makinesi' : 'Buzdolabı');
    }
  }
  assert.ok(appointments('tuzla-buzdolabi-servisi.html').some(p => p.get('mahalle') === 'Aydınlı'));
  assert.match(read('iletisim.html'), /<option>Ocak<\/option>/);
});

test('Local service cards keep the visitor in the selected district', () => {
  for (const area of ['kartal','tuzla','kurtkoy']) {
    const html = read(area + '-beyaz-esya-servisi.html');
    for (const device of ['camasir-makinesi','bulasik-makinesi','buzdolabi','klima','kombi']) {
      const file = area + '-' + device + '-servisi.html';
      assert.ok(html.includes('class="ds-card-link" href="' + file + '"'), file);
    }
  }
  for (const page of ['kurtkoy-beyaz-esya-servisi.html','kurtkoy-kombi-servisi.html']) {
    for (const p of appointments(page)) {
      assert.equal(p.get('ilce'), 'Pendik');
      assert.equal(p.get('mahalle'), 'Kurtköy');
      if (page.includes('kombi')) assert.equal(p.get('cihaz'), 'Kombi');
    }
  }
});

test('Kurtköy directory links all eight cards to local services', () => {
  const cards = Array.from(read('kurtkoy-hizmetler.html').matchAll(/class="ds-card-link" href="([^"]+)"/g), m => m[1]);
  assert.equal(new Set(cards).size, 8);
  for (const file of cards) {
    assert.match(file, /^kurtkoy-.*-servisi\.html$/);
    assert.ok(appointments(file).some(p => p.get('mahalle') === 'Kurtköy' && p.get('cihaz')));
  }
});
