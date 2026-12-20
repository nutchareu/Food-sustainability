(function () {
  // ค่า kgCO2e ต่อ 1 กก. ของผลิตภัณฑ์ — Poore & Nemecek (2018), Science 360(6392); ข้อมูลโดย Our World in Data (ค่าเฉลี่ยโลก ปี 2010)
  var GROUPS = [
    { title: 'พืชและธัญพืช', items: [
      { id: 'veg', name: 'ผักอื่น ๆ', f: 0.53 },
      { id: 'potato', name: 'มันฝรั่ง', f: 0.46 },
      { id: 'tomato', name: 'มะเขือเทศ', f: 2.09 },
      { id: 'fruit', name: 'ผลไม้อื่น ๆ', f: 1.05 },
      { id: 'banana', name: 'กล้วย', f: 0.86 },
      { id: 'rice', name: 'ข้าว', f: 4.45 },
      { id: 'bread', name: 'ขนมปัง/แป้งสาลี', f: 1.57 },
      { id: 'tofu', name: 'เต้าหู้', f: 3.16 }
    ]},
    { title: 'นมและไข่', items: [
      { id: 'egg', name: 'ไข่', f: 4.67 },
      { id: 'milk', name: 'นม', f: 3.15 },
      { id: 'cheese', name: 'ชีส', f: 23.88 }
    ]},
    { title: 'เนื้อสัตว์และอาหารทะเล', items: [
      { id: 'chicken', name: 'เนื้อไก่', f: 9.87 },
      { id: 'pork', name: 'เนื้อหมู', f: 12.31 },
      { id: 'fish', name: 'ปลาเลี้ยง', f: 13.63 },
      { id: 'shrimp', name: 'กุ้งเลี้ยง', f: 26.87 },
      { id: 'beef', name: 'เนื้อวัว (โคเนื้อ)', f: 99.48 }
    ]}
  ];

  // ค่าสำหรับการเทียบเท่า
  var GRID = 0.4750;               // kgCO2e/kWh — อบก. (TGO) Scope 2 ไฟฟ้า มีผลปี 2026
  var CAR = 2.2327 / 12;           // kgCO2e/กม. = 2.2327 kgCO2e/ลิตรน้ำมันเบนซิน (อบก.) หาร 12 กม./ลิตร (ค่าสมมติ)
  var AC_KW = 1;                   // สมมติแอร์ใช้ไฟ 1 กิโลวัตต์
  var BKK_PTY = 150;               // ระยะกรุงเทพฯ–พัทยา ประมาณ 150 กม.

  var host = document.getElementById('cc-inputs');
  if (!host) return;

  var html = '';
  GROUPS.forEach(function (g) {
    html += '<fieldset class="cc-group"><legend>' + g.title + '</legend><div class="cc-foods">';
    g.items.forEach(function (it) {
      html += '<label class="cc-food" for="cc-' + it.id + '">' +
        '<span class="cc-name">' + it.name + '<small>' + it.f + ' kgCO₂e/กก.</small></span>' +
        '<span class="cc-field"><input id="cc-' + it.id + '" data-f="' + it.f + '" data-name="' + it.name +
        '" type="number" min="0" step="50" inputmode="numeric" placeholder="0"><span class="cc-unit">กรัม</span></span>' +
        '</label>';
    });
    html += '</div></fieldset>';
  });
  html += '<div class="cc-mini" aria-hidden="true"><span>รวมต่อสัปดาห์</span><b id="cc-mini">0</b><span>kgCO₂e</span></div>';
  host.innerHTML = html;

  var inputs = host.querySelectorAll('input');
  var elWeek = document.getElementById('cc-week');
  var elYear = document.getElementById('cc-year');
  var elWeight = document.getElementById('cc-weight');
  var elTop = document.getElementById('cc-top');
  var elMsg = document.getElementById('cc-msg');
  var elMini = document.getElementById('cc-mini');
  var elEmpty = document.getElementById('cc-empty');
  var elDetail = document.getElementById('cc-detail');
  var elKm = document.getElementById('cc-km');
  var elBkk = document.getElementById('cc-bkk');
  var elKwh = document.getElementById('cc-kwh');
  var elAc = document.getElementById('cc-ac');

  function fmt(n) {
    var d = n >= 100 ? 0 : (n >= 10 ? 1 : 2);
    return n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: d });
  }

  function update() {
    var items = [], total = 0, weight = 0;
    Array.prototype.forEach.call(inputs, function (el) {
      var g = parseFloat(el.value);
      if (!(g > 0)) return;
      var kg = g / 1000, co2 = kg * parseFloat(el.getAttribute('data-f'));
      items.push({ name: el.getAttribute('data-name'), kg: kg, co2: co2 });
      total += co2; weight += kg;
    });

    elMini.textContent = fmt(total);
    elEmpty.hidden = total > 0;
    elDetail.hidden = !(total > 0);
    if (!(total > 0)) return;

    elWeek.textContent = fmt(total);
    elYear.textContent = fmt(total * 52);
    elWeight.textContent = fmt(weight);

    var km = total / CAR, kwh = total / GRID;
    if (elKm) elKm.textContent = fmt(km);
    if (elBkk) elBkk.textContent = km >= 75
      ? ' (ประมาณ ' + fmt(Math.round(km / BKK_PTY * 10) / 10) + ' เท่าของระยะกรุงเทพฯ–พัทยา)' : '';
    if (elKwh) elKwh.textContent = fmt(kwh);
    if (elAc) elAc.textContent = fmt(kwh / AC_KW);

    items.sort(function (a, b) { return b.co2 - a.co2; });
    elTop.innerHTML = items.slice(0, 5).map(function (it) {
      var p = it.co2 / total * 100;
      return '<li><div class="cc-row"><span>' + it.name + '</span><span>' + fmt(it.co2) + ' kgCO₂e · ' + Math.round(p) + '%</span></div>' +
        '<div class="cc-bar"><i style="width:' + Math.max(p, 2) + '%"></i></div></li>';
    }).join('');

    var top = items[0];
    var share = top.co2 / total * 100;
    var wshare = top.kg / weight * 100;
    var msg = 'ตัวการหลักคือ ' + top.name + ' คิดเป็น ' + Math.round(share) + '% ของก๊าซเรือนกระจกทั้งหมด';
    if (share - wshare >= 15) msg += ' ทั้งที่มีน้ำหนักเพียง ' + Math.round(wshare) + '% ของอาหารที่ทิ้ง';
    elMsg.textContent = msg;
  }

  host.addEventListener('input', update);
  var reset = document.getElementById('cc-reset');
  if (reset) reset.addEventListener('click', function () {
    Array.prototype.forEach.call(inputs, function (el) { el.value = ''; });
    update();
  });
  update();
})();
