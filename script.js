        function fmt(v, d = 2) { return Number(v).toFixed(d); }

        function calculateAll() {
            // inputs
            const L = parseFloat(document.getElementById('length').value) || 0;
            const W = parseFloat(document.getElementById('width').value) || 0;
            const H = parseFloat(document.getElementById('height').value) || 0;

            const lambdaWall = parseFloat(document.getElementById('wallMaterial').value) || 0;
            const tWall_mm = parseFloat(document.getElementById('wallThickness').value) || 0;
            const tWall = tWall_mm / 1000 || 0;

            const Awindows = parseFloat(document.getElementById('windowArea').value) || 0;
            const Uw = parseFloat(document.getElementById('windowU').value) || 0;
            const windowCount = parseInt(document.getElementById('windowCount').value) || 0;

            const lambdaRoof = parseFloat(document.getElementById('roofMaterial').value) || 0;
            const tRoof_mm = parseFloat(document.getElementById('roofThickness').value) || 0;
            const tRoof = tRoof_mm / 1000 || 0;
            const roofIsExternal = document.getElementById('roofIsExternal').value === 'true';

            const lambdaFloor = parseFloat(document.getElementById('floorMaterial').value) || 0;
            const tFloor_mm = parseFloat(document.getElementById('floorThickness').value) || 0;
            const tFloor = tFloor_mm / 1000 || 0;
            const floorIsExternal = document.getElementById('floorIsExternal').value === 'true';

            const north = document.getElementById('north').checked;
            const south = document.getElementById('south').checked;
            const east = document.getElementById('east').checked;
            const west = document.getElementById('west').checked;

            const Tinside = parseFloat(document.getElementById('tInside').value) || 0;
            const Toutside = parseFloat(document.getElementById('tOutside').value) || 0;
            const deltaT = Tinside - Toutside;

            const pricePerKwh = parseFloat(document.getElementById('pricePerKwh').value) || 0.0;

            // areas
            const Awall_north = north ? L * H : 0;
            const Awall_south = south ? L * H : 0;
            const Awall_east = east ? W * H : 0;
            const Awall_west = west ? W * H : 0;
            const Awall_total = Awall_north + Awall_south + Awall_east + Awall_west;

            const Aroof = L * W;
            const Afloor = L * W;

            // U values: U = lambda / t  (note: if multilayer, should use R = sum(t/lambda))
            const Uwall = tWall > 0 ? (lambdaWall / tWall) : 0;
            const Uroof = tRoof > 0 ? (lambdaRoof / tRoof) : 0;
            const Ufloor = tFloor > 0 ? (lambdaFloor / tFloor) : 0;

            // heat loss in W (instant)
            const Qwalls = Uwall * Awall_total * deltaT;
            const Qwindows = Uw * Awindows * deltaT;
            const Qroof = roofIsExternal ? Uroof * Aroof * deltaT : 0;
            const Qfloor = floorIsExternal ? Ufloor * Afloor * deltaT : 0;

            const Qtot = Qwalls + Qwindows + Qroof + Qfloor; // W

            const Qtot_kW = Qtot / 1000;
            const Qtot_kWh_perHour = Qtot_kW * 1;
            const Qtot_kWh_perDay = Qtot_kWh_perHour * 24;
            const Qtot_kWh_perMonth = Qtot_kWh_perDay * 30;

            const cost_perHour = Qtot_kWh_perHour * pricePerKwh;
            const cost_perDay = Qtot_kWh_perDay * pricePerKwh;
            const cost_perMonth = Qtot_kWh_perMonth * pricePerKwh;

            const parts = [
                { name: 'Devorlar', Q: Qwalls },
                { name: 'Derazalar', Q: Qwindows },
                { name: 'Shift', Q: Qroof },
                { name: 'Pol', Q: Qfloor }
            ];
            const partsSum = parts.reduce((s, p) => s + Math.max(0, p.Q), 0);
            parts.forEach(p => p.percent = partsSum > 0 ? (p.Q / partsSum * 100) : 0);

            const warnings = [];
            if (Qtot_kW < 0) warnings.push('Diqqat: Qtot < 0 — deltaT yoki belgilarni tekshiring.');
            if (Qtot_kW >= 1000) {
                warnings.push('Ogohlantirish: hisoblangan instant quvvat juda katta: ' + fmt(Qtot_kW, 2) + ' kW (ya\'ni ' + fmt(Qtot_kW / 1000, 2) + ' MW). Bu real emas yoki birlik/inputsda xato bo\'lishi mumkin (mm yoki maydon noto\'g\'ri kiritilgan).');
            }
            if (Qtot_kW >= 20) {
                warnings.push('Eslatma: agar siz bir soatda ~' + fmt(Qtot_kW, 2) + ' kWh chiqayotganini ko\'rsangiz — bu katta sarf. Misol uchun 20 kW = 20 kWh/soat.');
            }
            if (Qtot_kW >= 20000) {
                warnings.push('Juda katta: 20,000 kW = 20 MW — odatda uy uchun hech qachon bunday chiqmaydi.');
            }
            if (tWall <= 0) warnings.push('Devor qalinligi 0 bo\'lsa yoki juda kichik — to\'g\'rilang (mm).');

            document.getElementById('QtotW').innerHTML = 'Qtot (instant): <strong>' + fmt(Qtot, 2) + ' W</strong>';
            document.getElementById('QtotkW').innerHTML = 'Instant: <strong>' + fmt(Qtot_kW, 3) + ' kW</strong>';
            document.getElementById('QtotkWhHour').innerHTML = '1 soatda yo\'qotiladi: <strong>' + fmt(Qtot_kWh_perHour, 3) + ' kWh</strong>';

            document.getElementById('perHour').innerHTML = '1 soat: <strong>' + fmt(Qtot_kWh_perHour, 3) + ' kWh</strong> — Xarajat: <strong>' + fmt(cost_perHour, 2) + '</strong>';
            document.getElementById('perDay').innerHTML = 'Kunlik (24h): <strong>' + fmt(Qtot_kWh_perDay, 3) + ' kWh</strong> — Xarajat: <strong>' + fmt(cost_perDay, 2) + '</strong>';
            document.getElementById('perMonth').innerHTML = 'Oylik (30 kun): <strong>' + fmt(Qtot_kWh_perMonth, 3) + ' kWh</strong> — Xarajat: <strong>' + fmt(cost_perMonth, 2) + '</strong>';

            let partsHtml = '<table><thead><tr><th>Element</th><th>Q (W)</th><th>%</th></tr></thead><tbody>';
            parts.forEach(p => {
                partsHtml += '<tr><td>' + p.name + '</td><td>' + fmt(p.Q, 2) + ' W</td><td>' + fmt(p.percent, 1) + '%</td></tr>';
            });
            partsHtml += '</tbody></table>';
            document.getElementById('partsTable').innerHTML = partsHtml;

            document.getElementById('warnings').innerHTML = (warnings.length ? ('<div class="warn">' + warnings.join('<br>') + '</div>') : '<div>Hech qanday ogohlantirish yo‘q.</div>');

            let dbg = [];
            dbg.push('<strong>=== Kiruvchi qiymatlar ===</strong>');
            dbg.push('L = ' + L + ' m, W = ' + W + ' m, H = ' + H + ' m');
            dbg.push('Devor: λ=' + lambdaWall + ' W/mK, t=' + tWall_mm + ' mm (' + tWall + ' m), U=' + fmt(Uwall, 4) + ' W/m²K');
            dbg.push('Tashqi devor maydoni (umumiy): <strong>' + fmt(Awall_total, 3) + ' m²</strong> (N=' + (north ? '1' : '0') + ', S=' + (south ? '1' : '0') + ', E=' + (east ? '1' : '0') + ', W=' + (west ? '1' : '0') + ')');
            dbg.push('Deraza: A=' + Awindows + ' m², U=' + Uw + ' W/m²K, soni=' + windowCount);
            dbg.push('Shift: λ=' + lambdaRoof + ', t=' + tRoof_mm + ' mm, U=' + fmt(Uroof, 4) + ', hisoblanadimi=' + (roofIsExternal ? 'Ha' : 'Yo‘q'));
            dbg.push('Pol: λ=' + lambdaFloor + ', t=' + tFloor_mm + ' mm, U=' + fmt(Ufloor, 4) + ', hisoblanadimi=' + (floorIsExternal ? 'Ha' : 'Yo‘q'));
            dbg.push('<br><strong>=== Harorat ===</strong>');
            dbg.push('Ichki: <strong>' + Tinside + ' °C</strong>, Tashqi: <strong>' + Toutside + ' °C</strong>, ΔT = <strong>' + fmt(deltaT, 2) + ' °C</strong>');
            dbg.push('<br><strong>=== Hisoblash (W)</strong>');
            dbg.push('Q<sub>devor</sub> = ' + fmt(Uwall, 4) + ' × ' + fmt(Awall_total, 3) + ' × ' + fmt(deltaT, 3) + ' = <strong>' + fmt(Qwalls, 3) + ' W</strong>');
            dbg.push('Q<sub>deraza</sub> = ' + fmt(Uw, 3) + ' × ' + fmt(Awindows, 3) + ' × ' + fmt(deltaT, 3) + ' = <strong>' + fmt(Qwindows, 3) + ' W</strong>');
            dbg.push('Q<sub>shift</sub> = ' + (roofIsExternal ? '<strong>' + fmt(Qroof, 3) + ' W</strong>' : '0 (hisoblanmadi)'));
            dbg.push('Q<sub>pol</sub> = ' + (floorIsExternal ? '<strong>' + fmt(Qfloor, 3) + ' W</strong>' : '0 (hisoblanmadi)'));
            dbg.push('<br><strong>Jami:</strong> Qtot = <strong>' + fmt(Qtot, 3) + ' W</strong> = <strong>' + fmt(Qtot_kW, 3) + ' kW</strong>');
            dbg.push('1 soatda energiya: <strong>' + fmt(Qtot_kWh_perHour, 3) + ' kWh</strong>');
            dbg.push('Kunlik: <strong>' + fmt(Qtot_kWh_perDay, 3) + ' kWh</strong>');
            dbg.push('Oylik: <strong>' + fmt(Qtot_kWh_perMonth, 3) + ' kWh</strong>');
            dbg.push('<br><strong>=== Xarajat (kiritilgan narx ' + pricePerKwh + ' ) ===</strong>');
            dbg.push('1 soat: <strong>' + fmt(cost_perHour, 3) + '</strong>');
            dbg.push('Kunlik: <strong>' + fmt(cost_perDay, 3) + '</strong>');
            dbg.push('Oylik: <strong>' + fmt(cost_perMonth, 3) + '</strong>');
            dbg.push('<br><strong>=== Izohlar ===</strong>');
            dbg.push('1) Qtot (W) — bu hozirgi (instant) issiqlik oqimi. Agar Qtot = 20000 kW degan bo‘lsa, bu 20 MW ga teng — bu uy uchun real emas; kiritilgan birlik yoki maydonlarda xato bor.');
            dbg.push('2) 1 soatda yo‘qotilgan energiya (kWh) = Qtot (kW) × 1 soat. Shuning uchun kW va kWh/soat sonlari bir xil numerik qiymatga ega (birliklar turlicha).');
            dbg.push('3) Agar siz qatlamli devor modellashini xohlasangiz (plita + izolyatsiya + gips) — R qiymatlarini yig‘ib, U=1/ΣR qilib aniqroq hisoblanadi.');

            document.getElementById('debugPanel').innerHTML = '<pre style="font-family:inherit;font-size:14px">' + dbg.join('\n') + '</pre>';

            return {
                Qtot, Qtot_kW, Qtot_kWh_perHour, Qtot_kWh_perDay, Qtot_kWh_perMonth,
                cost_perHour, cost_perDay, cost_perMonth, parts
            };
        }

        document.getElementById('calcBtn').addEventListener('click', () => {
            calculateAll();
        });

        document.getElementById('copyBtn').addEventListener('click', () => {
            const txt = document.getElementById('debugPanel').textContent;
            navigator.clipboard?.writeText(txt).then(() => alert('Batafsil qiymatlar nusxalandi'), () => alert('Clipboardga nusxalashning imkoni yo‘q'));
        });

        document.getElementById('resetBtn').addEventListener('click', () => {
            document.getElementById('length').value = 5;
            document.getElementById('width').value = 4;
            document.getElementById('height').value = 3;
            document.getElementById('wallThickness').value = 380;
            document.getElementById('windowArea').value = 4;
            document.getElementById('windowU').value = 2.8;
            document.getElementById('roofThickness').value = 200;
            document.getElementById('floorThickness').value = 150;
            document.getElementById('tInside').value = 20;
            document.getElementById('tOutside').value = -15;
            document.getElementById('pricePerKwh').value = 0.12;
            calculateAll();
        });

        window.addEventListener('load', () => {
            calculateAll();
        });