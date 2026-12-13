(function (global) {
  'use strict';

  // =========================================================================
  // BÖLÜM 8 KONU ANLATIMI MODÜLLERİ (PDF s. 336–382)
  // Yalnızca kitaptaki konu anlatımı ve NOTLAR/ÖZET kutuları temel alınmıştır.
  // =========================================================================
  const lessons = [
    {
      id: 'sec-8-1',
      code: '8-1',
      title: 'Genel Bakış: Neden İletim Hattı ve Kılavuzlanan TEM Dalgalar?',
      pdfPages: 's. 336–338',
      readTime: '4 dk',
      relatedExamples: ['8-1'],
      coreIdea: 'Uzaya serbestçe ışıyan bir kaynağın gücü $4\\pi R^2$ küre yüzeyine dağılıp zayıflar; noktadan-noktaya verimli güç ve bilgi aktarımı için elektromanyetik enerji iki iletkenli bir iletim hattıyla kılavuzlanmalıdır.',
      html: `
        <div class="concept-hero">
          <div class="hero-kicker">FİZİKSEL SEZGİ</div>
          <h3>Işıma Neden Verimsizdir, Kılavuzlama Neyi Değiştirir?</h3>
          <p>Zamanla değişen yükler ve akımlar elektromanyetik dalga üretir ve bu dalgalar ortamda ışık hızıyla güç taşır. Ancak tümyönlü (veya yüksek yönlülüklü bir antenle dahi) uzaya yayılan dalganın gücü, uzaklık arttıkça devasa bir küresel yüzeye dağılır; alıcıya düşen <strong>ortalama güç yoğunluğu</strong> ($\\text{W/m}^2$) çok küçülür.</p>
          <p><strong>Çözüm:</strong> Enerjiyi uzaya saçmak yerine, iki paralel iletkenden oluşan bir <strong>iletim hattı</strong> boyunca <em>Enine Elektromanyetik (TEM — Transverse Electromagnetic)</em> dalga olarak hedefe kılavuzlamak!</p>
        </div>

        <h4>TEM Dalgası Destekleyen Üç En Yaygın İki-İletkenli Hat Tipi (Şekil 8-1)</h4>
        <div class="cards-grid-3">
          <div class="info-card">
            <div class="info-tag">a) Paralel-Plaka / Şerit Hat</div>
            <p>Düzgün kalınlıklı bir dielektrik katmanla ayrılan iki paralel iletken düzlemden oluşur. Mikrodalga frekanslarında baskılı devre (PCB) teknolojisiyle dielektrik alttaş üzerine ucuza üretilen biçimine <strong>şerit hat (mikroşerit)</strong> denir.</p>
          </div>
          <div class="info-card">
            <div class="info-tag">b) İki-Telli İletim Hattı</div>
            <p>Aralarında sabit $D$ uzaklığı bulunan iki paralel iletken telden oluşur. Direklerle taşınan güç ve telefon hatları ile çatı anteninden televizyona inen düz ikiz giriş kabloları en bilinen örnekleridir.</p>
          </div>
          <div class="info-card">
            <div class="info-tag">c) Eş Eksenli (Koaksiyel) Hat</div>
            <p>Dielektrik ortamla ayrılmış bir iç iletken ve eşmerkezli dış iletken kılıftan oluşur. <strong>En büyük üstünlüğü:</strong> $\\mathbf{E}$ ve $\\mathbf{H}$ alanları tamamen iç dielektrik bölgeye hapsolur; dış girişim (parazit) bağlaşması yok denecek kadar azdır (TV, telefon ve yüksek frekans ölçüm kabloları).</p>
          </div>
        </div>

        <div class="callout callout-tip">
          <strong>Bölüm 7 ile Büyük Köprü:</strong> İletim hatlarıyla kılavuzlanan TEM dalgaların matematiksel yapısı, 7. Bölüm'deki sınırsız ortamda yayılan <em>düzgün düzlem dalga</em> ile birebir aynıdır! Kompleks sayı işlemlerini tekrar tekrar yapmamak için ise bölümün ikinci yarısında efsanevi <strong>Smith grafiğini</strong> kullanacağız.
        </div>
      `,
      quiz: {
        question: 'Eş eksenli (koaksiyel) iletim hattını iki-telli hatta göre hassas yüksek-frekans ölçümlerinde üstün kılan temel fiziksel özellik nedir?',
        options: [
          'Sadece doğru akım (DC) taşıyabilmesi',
          'Elektrik ve manyetik alanların tamamen iç dielektrik bölgeye hapsolması ve dış girişim bağlaşmasının çok az olması',
          'Dielektrik kaybının her frekansta negatif olması',
          'Üzerinde hiçbir zaman yansıma oluşmaması'
        ],
        correctIndex: 1,
        explanation: 'Koaksiyel kabloda dış iletken kılıf sayesinde E ve H alanları iç dielektrik bölgeye hapsedilir; böylece dış dünyadan parazit kapmaz ve dışarıya ışıma yapmaz.'
      }
    },

    {
      id: 'sec-8-2',
      code: '8-2',
      title: 'Genel İletim Hattı (Telgrafçı) Denklemleri ve Yayılma Sabiti',
      pdfPages: 's. 338–341',
      readTime: '6 dk',
      relatedExamples: [],
      coreIdea: 'Fiziksel boyutu dalga boyu $\\lambda$ ile kıyaslanabilir (veya birçok $\\lambda$ uzunluğunda) olan hatlarda akım ve gerilim konuma göre değişir; $\\Delta z$ diferansiyel parçasına KVL ve KCL uygulanması eşlenmiş dalga denklemlerini doğurur.',
      html: `
        <div class="compare-split">
          <div class="compare-box">
            <h4>🔌 Olağan Elektrik Devresi ($\\text{Boyut} \\ll \\lambda$)</h4>
            <ul>
              <li>Devre elemanları <strong>ayrık ve toplu (lumped)</strong> kabul edilir.</li>
              <li>Bir elemanın üzerinden geçen akım konumla değişmez (faz farkı ihmal edilir).</li>
              <li>Duran dalga oluşmaz.</li>
            </ul>
          </div>
          <div class="compare-box highlight">
            <h4>〰️ İletim Hattı ($\\text{Boyut} \\gtrsim \\lambda$)</h4>
            <ul>
              <li>Uzunluk boyunca <strong>dağıtılmış parametrelerle</strong> ($R, L, G, C$ birim uzunluk başına) modellenmelidir.</li>
              <li>Gerilim ve akım hat boyunca dalga olarak yayılır.</li>
              <li>Empedans uyumu dışında hat üzerinde <strong>duran dalgalar</strong> vardır.</li>
            </ul>
          </div>
        </div>

        <h4>Diferansiyel $\\Delta z$ Parçasının Eşdeğer Devresi (Şekil 8-2)</h4>
        <p>İki paralel iletkenden oluşan düzgün bir hattın $\\Delta z$ uzunluğundaki dilimi dört dağıtılmış parametreyle tanımlanır:</p>
        <ul>
          <li><strong>$R$ ($\\Omega/\\text{m}$):</strong> Birim uzunluk başına <em>seri direnç</em> (her iki iletkenin toplamı).</li>
          <li><strong>$L$ ($\\text{H/m}$):</strong> Birim uzunluk başına <em>seri endüktans</em> (her iki iletken için).</li>
          <li><strong>$G$ ($\\text{S/m}$):</strong> Birim uzunluk başına <em>paralel iletkenlik</em> (iletkenler arası dielektrik yalıtkanın kaçak kaybı).</li>
          <li><strong>$C$ ($\\text{F/m}$):</strong> Birim uzunluk başına <em>paralel kapasitans</em>.</li>
        </ul>

        <div class="formula-derivation-card">
          <div class="fd-step">
            <span class="fd-num">1</span>
            <div>
              <strong>Kirchhoff Gerilim ve Akım Yasaları ($\\Delta z \\to 0$ Limiti):</strong>
              Çevreye KVL ve $N$ düğümüne KCL uygulanıp $\\Delta z \\to 0$ limiti alındığında <strong>genel iletim hattı (Telgrafçı) kısmi diferansiyel denklemleri</strong> elde edilir:
              $$-\\frac{\\partial v(z,t)}{\\partial z} = R\\,i(z,t) + L\\frac{\\partial i(z,t)}{\\partial t} \\qquad (8\\text{-}3)$$
              $$-\\frac{\\partial i(z,t)}{\\partial z} = G\\,v(z,t) + C\\frac{\\partial v(z,t)}{\\partial t} \\qquad (8\\text{-}5)$$
            </div>
          </div>
          <div class="fd-step">
            <span class="fd-num">2</span>
            <div>
              <strong>Zamanda-Harmonik Fazör Biçimi (Kosinüs Referansı):</strong>
              $v(z,t) = \\mathfrak{Re}[V(z)e^{j\\omega t}]$ ve $i(z,t) = \\mathfrak{Re}[I(z)e^{j\\omega t}]$ yazılırsa kısmi türevler $j\\omega$ çarpanına dönüşür:
              $$-\\frac{dV(z)}{dz} = (R + j\\omega L)I(z) \\quad (8\\text{-}8), \\qquad -\\frac{dI(z)}{dz} = (G + j\\omega C)V(z) \\quad (8\\text{-}9)$$
            </div>
          </div>
          <div class="fd-step">
            <span class="fd-num">3</span>
            <div>
              <strong>İkinci Mertebeden Dalga (Helmholtz) Denklemleri ve Yayılma Sabiti:</strong>
              İki denklem birleştirildiğinde $V(z)$ ve $I(z)$ için aynı dalga denklemi çıkar:
              $$\\frac{d^2 V(z)}{dz^2} = \\gamma^2 V(z) \\quad (8\\text{-}10), \\qquad \\frac{d^2 I(z)}{dz^2} = \\gamma^2 I(z) \\quad (8\\text{-}11)$$
              $$\\gamma = \\alpha + j\\beta = \\sqrt{(R + j\\omega L)(G + j\\omega C)} \\quad (\\text{m}^{-1}) \\qquad (8\\text{-}12)$$
            </div>
          </div>
        </div>

        <div class="callout callout-warn">
          <strong>Tuzak Avcısı — "Sabit" Kelimesine Aldanmayın!</strong> $\\gamma$'nın reel kısmı <strong>zayıflama sabiti $\\alpha$ ($\\text{Np/m}$)</strong>, sanal kısmı ise <strong>faz sabiti $\\beta$ ($\\text{rad/m}$)</strong> olarak adlandırılır. Ancak genel kayıplı bir hatta $\\alpha$ ve $\\beta$ sabit sayılar değildir; açısal frekans $\\omega$'ya karmaşık biçimde bağlıdır!
        </div>
      `,
      quiz: {
        question: 'Eş. (8-8) ve (8-9) fazör Telgrafçı denklemlerinde seri empedans ve paralel admitans çiftleri aşağıdakilerden hangisidir?',
        options: [
          'Seri: (R + jωC), Paralel: (G + jωL)',
          'Seri: (R + jωL), Paralel: (G + jωC)',
          'Seri: (1/G + jωL), Paralel: (1/R + jωC)',
          'Seri: jωRL, Paralel: jωGC'
        ],
        correctIndex: 1,
        explanation: 'İletkenlerin direnci R ve endüktansı L seri kolda (Z_seri = R + jωL); dielektrik kayıp iletkenliği G ve kapasitans C paralel kolda (Y_paralel = G + jωC) yer alır.'
      }
    },

    {
      id: 'sec-8-3',
      code: '8-3',
      title: 'İletim Hattı Parametreleri (R, L, G, C) ve 3B Alan Laboratuvarı',
      pdfPages: 's. 341–346',
      readTime: '7 dk',
      labType: '3d-line',
      relatedExamples: ['8-1'],
      coreIdea: 'Homojen $(\\mu, \\epsilon, \\sigma)$ ortamındaki tüm iki-iletkenli TEM hatlarda geometriden bağımsız olarak $LC = \\mu\\epsilon$ ve $G/C = \\sigma/\\epsilon$ geçerlidir! Yani tek bir parametreyi ($C$) bulmak $L$ ve $G$\'yi anında verir.',
      html: `
        <div class="concept-hero">
          <div class="hero-kicker">ALTIN KISAYOL (EŞ. 8-15 VE 8-16)</div>
          <h3>Geometri Değişse Bile Değişmeyen İki Evrensel Bağıntı</h3>
          <p>İyi iletkenlerden yapılmış bir hatta seri direnç $R$ ihmal edildiğinde yayılma sabiti $\\gamma = j\\omega\\sqrt{LC}(1 + G/j\\omega C)^{1/2}$ olur. Bunu aynı $(\\mu, \\epsilon, \\sigma)$ ortamındaki TEM düzlem dalganın $\\gamma = j\\omega\\sqrt{\\mu\\epsilon}(1 + \\sigma/j\\omega\\epsilon)^{1/2}$ ifadesiyle karşılaştırdığımızda <strong>hat tipinden bağımsız</strong> şu muazzam iki yasa ortaya çıkar:</p>
          $$LC = \\mu\\epsilon \\qquad (8\\text{-}16), \\qquad\\qquad \\frac{G}{C} = \\frac{\\sigma}{\\epsilon} \\qquad (8\\text{-}15)$$
        </div>

        <h4>Üç Temel İletim Hattının Dağıtılmış Parametreleri (Tablo 8-1)</h4>
        <p>Yüksek frekanslarda akım iletken yüzeyinde $\\delta = 1/\\sqrt{\\pi f \\mu_c \\sigma_c}$ <strong>deri kalınlığına</strong> sıkışır; yüzey direnci $R_s = \\sqrt{\\pi f \\mu_c / \\sigma_c}$ olup iç öz endüktans ihmal edilebilir düzeye iner:</p>
        <div class="table-scroll">
          <table class="studio-table">
            <thead>
              <tr>
                <th>Parametre</th>
                <th>Paralel-Plaka ($w, d$)</th>
                <th>İki-Telli ($a, D$)</th>
                <th>Eş Eksenli / Koaks ($a, b$)</th>
                <th>Birim</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>$R$</strong> (Seri Direnç)</td>
                <td>$\\dfrac{2}{w}R_s$</td>
                <td>$\\dfrac{R_s}{\\pi a}$</td>
                <td>$\\dfrac{R_s}{2\\pi}\\left(\\dfrac{1}{a} + \\dfrac{1}{b}\\right)$</td>
                <td>$\\Omega/\\text{m}$</td>
              </tr>
              <tr>
                <td><strong>$L$</strong> (Dış Endüktans)</td>
                <td>$\\mu\\dfrac{d}{w}$</td>
                <td>$\\dfrac{\\mu}{\\pi}\\cosh^{-1}\\!\\left(\\dfrac{D}{2a}\\right)$</td>
                <td>$\\dfrac{\\mu}{2\\pi}\\ln\\!\\left(\\dfrac{b}{a}\\right)$</td>
                <td>$\\text{H/m}$</td>
              </tr>
              <tr>
                <td><strong>$G$</strong> (Paralel İletkenlik)</td>
                <td>$\\sigma\\dfrac{w}{d}$</td>
                <td>$\\dfrac{\\pi\\sigma}{\\cosh^{-1}(D/2a)}$</td>
                <td>$\\dfrac{2\\pi\\sigma}{\\ln(b/a)}$</td>
                <td>$\\text{S/m}$</td>
              </tr>
              <tr>
                <td><strong>$C$</strong> (Kapasitans)</td>
                <td>$\\epsilon\\dfrac{w}{d}$</td>
                <td>$\\dfrac{\\pi\\epsilon}{\\cosh^{-1}(D/2a)}$</td>
                <td>$\\dfrac{2\\pi\\epsilon}{\\ln(b/a)}$</td>
                <td>$\\text{F/m}$</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p class="dim-note">Not: İki-telli hatta $(D/2a)^2 \\gg 1$ ise $\\cosh^{-1}(D/2a) \\cong \\ln(D/a)$ yaklaştırması kullanılabilir.</p>

        <div class="callout callout-danger">
          <strong>3 Kritik Kavramsal Tuzak (Kitap Notları, s. 346):</strong>
          <ol>
            <li><strong>$R \\neq 1/G$!</strong> $R$, metal iletkenlerin boyunca akan akıma gösterdiği seri dirençtir ($\\sigma_c$'ye bağlı); $G$ ise iki iletken arasındaki dielektrik yalıtkanın kaçak iletkenliğidir ($\\sigma$'ya bağlı).</li>
            <li><strong>$\\sigma_c, \\mu_c$ ile $\\sigma, \\mu$'yü asla karıştırmayın:</strong> Alt indisli $(\\mu_c, \\sigma_c)$ metal iletkene, indissiz $(\\mu, \\epsilon, \\sigma)$ yalıtkan ortama aittir.</li>
            <li><strong>Kayıplı hatta dalga tam TEM değildir:</strong> $R \\neq 0$ olması metal yüzeyinde yayılma yönünde teğetsel bir $E_z$ bileşeni yaratır (yarı-TEM).</li>
          </ol>
        </div>
      `,
      quiz: {
        question: 'Kayıpsız teflon (ε_r = 2.25, μ_r = 1) dolgulu herhangi bir koaksiyel kabloda birim uzunluk kapasitansı C = 100 pF/m ölçülmüştür. Kablonun yarıçaplarını hiç bilmeden birim uzunluk endüktansı L bulunabilir mi?',
        options: [
          'Hayır, a ve b yarıçapları olmadan L hesaplanamaz',
          'Evet! LC = με = μ₀ε₀ε_r bağıntısından L = (2.25 / 9×10¹⁶) / 10⁻¹⁰ = 0.25 μH/m bulunur',
          'Evet, L = 1/C formülünden bulunur',
          'Sadece çalışma frekansı verilirse bulunabilir'
        ],
        correctIndex: 1,
        explanation: 'LC = με = ε_r / c² evrensel TEM bağıntısı geometriden bağımsızdır: L = (2.25 / 9×10¹⁶) / (100×10⁻¹²) = 0.25×10⁻⁶ H/m = 0.25 μH/m!'
      }
    },

    {
      id: 'sec-8-3-1',
      code: '8-3.1',
      title: 'Mikroşerit ve Üç-Plakalı (Stripline) Hatlar',
      pdfPages: 's. 346–347',
      readTime: '4 dk',
      relatedExamples: ['8-1'],
      coreIdea: 'Mikroşerit hatta alan çizgilerinin bir kısmı havaya taştığı için dalga yarı-TEM ve dağıtıcıdır; şeridi iki toprak düzlemi arasına gömen üç-plakalı hat (stripline) ise kaçak alanları hapseder ve öz empedansı yarıya indirir.',
      html: `
        <div class="compare-split">
          <div class="compare-box">
            <h4>📐 Mikroşerit (Şerit) Hat — Şekil 8-3(a)</h4>
            <p>Topraklanmış iletken düzlem üzerindeki dielektrik alttaş ve en üstteki ince metal şeritten oluşur. Katı-hal mikrodalga devre elemanlarıyla tek kartta kolayca entegre edilir.</p>
            <ul>
              <li>Alanların tümü alttaş içinde kalmaz; bir kısmı şerit dışındaki <strong>hava bölgesine</strong> uzanır (saçaklanma).</li>
              <li>Komşu devrelerde girişime yol açabilir.</li>
              <li>Homojen olmayan (alttaş + hava) ortam nedeniyle tam analitik çözümü zordur; yarı-empirik formüller kullanılır, parametreler <strong>frekans bağımlıdır</strong> ve hat <strong>dağıtıcıdır (dispersive)</strong>.</li>
              <li>$w \\gg d$ ve $\\epsilon_r$ büyük olduğunda paralel-plaka TEM yaklaştırması tatmin edici sonuç verir.</li>
            </ul>
          </div>
          <div class="compare-box highlight">
            <h4>🛡️ Üç-Plakalı Hat (Stripline) — Şekil 8-3(b)</h4>
            <p>İnce metal şerit ortada kalacak biçimde dielektrik alttaşın <strong>hem altına hem üstüne</strong> topraklanmış iletken düzlem konur.</p>
            <ul>
              <li>Parazitik kaçak alanları büyük ölçüde yok eder (tam homojen dielektrik içinde saf TEM!).</li>
              <li>Üretimi ve devre montajı mikroşeride göre daha zor ve pahalıdır.</li>
              <li><strong>Kritik Oran:</strong> Üst ve alt toprak düzlemleri paralel iki kapasitans kanalı oluşturduğundan, üç-plakalı hattın öz empedansı karşılık gelen şerit hattınkinin <strong>tam yarısıdır</strong> ($Z_{0,\\text{üç-plaka}} = \\frac{1}{2}Z_{0,\\text{şerit}}$).</li>
            </ul>
          </div>
        </div>
      `,
      quiz: {
        question: 'Mikroşerit hatların yüksek frekanslarda "dağıtıcı (dispersive)" davranmasının temel fiziksel nedeni nedir?',
        options: [
          'Toprak düzleminin bakırdan yapılması',
          'Elektrik alan çizgilerinin hem dielektrik alttaşta hem de üstteki hava bölgesinde yayılması nedeniyle etkin parametrelerin frekansa bağımlı olması',
          'DC akımı hiç geçirmemesi',
          'Kapasitansının sıfır olması'
        ],
        correctIndex: 1,
        explanation: 'Alanların bir kısmı alttaşta (hız c/√ε_r), bir kısmı havada (hız c) bulunduğundan saf TEM koşulu bozulur; etkin dielektrik sabiti ve öz empedans frekansla değişir.'
      }
    },

    {
      id: 'sec-8-4',
      code: '8-4',
      title: 'Sonsuz Hatlar, Öz Empedans Z₀, Kayıpsız ve Bozulmasız (Heaviside) Hatlar',
      pdfPages: 's. 347–350',
      readTime: '8 dk',
      labType: 'dispersion',
      relatedExamples: ['8-1'],
      coreIdea: 'Sonsuz (veya uyumlu) bir hatta yansıma yoktur; her noktada ileri dalganın gerilim/akım oranı $Z_0 = \\sqrt{(R+j\\omega L)/(G+j\\omega C)}$ öz empedansına eşittir. $R/L = G/C$ (Heaviside koşulu) sağlandığında sinyal zayıflasa bile şekli bozulmaz!',
      html: `
        <h4>İleri ($+z$) ve Geri ($-z$) Yürüyen Dalgalar ve Öz Empedans $Z_0$</h4>
        <p>Eş. (8-10) ve (8-11) dalga denklemlerinin genel çözümleri $+z$ ve $-z$ yönünde ilerleyen iki dalganın toplamıdır:</p>
        $$V(z) = V^+(z) + V^-(z) = V_0^+ e^{-\\gamma z} + V_0^- e^{\\gamma z} \\quad (8\\text{-}33), \\qquad I(z) = I_0^+ e^{-\\gamma z} + I_0^- e^{\\gamma z} \\quad (8\\text{-}34)$$
        <p>Telgrafçı denkleminde yerine konduğunda dalga genlikleri arasındaki oran hattın <strong>öz empedansını ($Z_0$)</strong> tanımlar (geri dalgadaki <strong>eksi işaretine</strong> dikkat!):</p>
        $$\\frac{V_0^+}{I_0^+} = -\\frac{V_0^-}{I_0^-} = Z_0 = \\sqrt{\\frac{R + j\\omega L}{G + j\\omega C}} = R_0 + jX_0 \\quad (\\Omega) \\qquad (8\\text{-}35, 8\\text{-}38)$$
        <p>Sonsuz uzunluktaki bir hatta sağdan geri dönen yansıma ($e^{+\\gamma z}$ terimi) olamaz; dolayısıyla herhangi bir $z$'de $V(z)/I(z) = Z_0$ sabittir. $\\gamma$ ve $Z_0$ hattın uzunluğuna değil, yalnızca $R, L, G, C$ ve $\\omega$'ya bağlıdır.</p>

        <h4>İki Çok Özel Rejim: Kayıpsız Hat vs Bozulmasız (Heaviside) Hat</h4>
        <div class="table-scroll">
          <table class="studio-table">
            <thead>
              <tr>
                <th>Özellik</th>
                <th>1. Kayıpsız Hat ($R = 0, G = 0$)</th>
                <th>2. Bozulmasız Hat ($\\dfrac{R}{L} = \\dfrac{G}{C}$, Eş. 8-46)</th>
                <th>Genel Kayıplı Hat ($\\dfrac{R}{L} \\neq \\dfrac{G}{C}$)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Zayıflama $\\alpha$</strong></td>
                <td>$0$</td>
                <td>$R\\sqrt{\\dfrac{C}{L}}$ (Frekans bağımsız sabit!)</td>
                <td>$\\omega$'ya bağlı (Farklı frekanslar farklı zayıflar)</td>
              </tr>
              <tr>
                <td><strong>Faz Sabiti $\\beta$</strong></td>
                <td>$\\omega\\sqrt{LC}$ ($\\omega$ ile tam lineer)</td>
                <td>$\\omega\\sqrt{LC}$ ($\\omega$ ile tam lineer!)</td>
                <td>$\\omega$'nın lineer olmayan fonksiyonu</td>
              </tr>
              <tr>
                <td><strong>Faz Hızı $u_p = \\omega/\\beta$</strong></td>
                <td>$\\dfrac{1}{\\sqrt{LC}} = \\dfrac{1}{\\sqrt{\\mu\\epsilon}}$ (Sabit)</td>
                <td>$\\dfrac{1}{\\sqrt{LC}} = \\dfrac{1}{\\sqrt{\\mu\\epsilon}}$ (Sabit!)</td>
                <td>Frekansa bağlı $u_p(\\omega)$ → <strong>Dağılma!</strong></td>
              </tr>
              <tr>
                <td><strong>Öz Empedans $Z_0$</strong></td>
                <td>$R_0 = \\sqrt{\\dfrac{L}{C}}, \\; X_0 = 0$</td>
                <td>$R_0 = \\sqrt{\\dfrac{L}{C}}, \\; X_0 = 0$ (Tam reel sabit!)</td>
                <td>Kompleks ve frekansa bağlı $R_0(\\omega) + jX_0(\\omega)$</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="callout callout-tip">
          <strong>Aşağıdaki Canlı Darbe Laboratuvarında Deneyin:</strong> Gerçek bilgi sinyalleri (ör. kare darbe, ses, veri paketi) tek bir sinüsten değil bir frekans bandından oluşur. Farklı harmonikler farklı hızda giderse sinyal <strong>dağılır (bozulur)</strong>. Kayıpsız her hat bozulmasızdır; ama bozulmasız bir hat kayıplı olabilir ($R/L = G/C$)!
        </div>
      `,
      quiz: {
        question: 'Bir iletim hattı için "Kayıpsız bir hat bozulmasızdır; ancak bozulmasız bir hat kayıplı olabilir" ifadesi doğru mudur?',
        options: [
          'Yanlıştır; kayıp varsa sinyal mutlaka şekil bozulmasına uğrar',
          'Doğrudur; R/L = G/C koşulu sağlandığında α = R√(C/L) > 0 sabit kalır ve u_p = 1/√(LC) tüm frekanslar için aynı olduğundan sinyal zayıflasa da şekli bozulmaz',
          'Yanlıştır; kayıpsız hatlar her zaman dağıtıcıdır',
          'Sadece doğru akımda geçerlidir'
        ],
        correctIndex: 1,
        explanation: 'Kitap s. 353 Not 3: R/L = G/C koşulunu sağlayan kayıplı bir hatta tüm frekans bileşenleri eşit oranda zayıflar ve aynı u_p hızıyla ilerler; sinyal küçülür ama dalga şekli bozulmaz.'
      }
    },

    {
      id: 'sec-8-4-1',
      code: '8-4.1',
      title: 'Güç Bağıntılarından Zayıflama Sabiti (α = P_L / 2P)',
      pdfPages: 's. 351–353',
      readTime: '5 dk',
      relatedExamples: ['8-2'],
      coreIdea: 'Gerilim ve akım genlikleri $e^{-\\alpha z}$ ile azaldığından, taşınan ortalama güç $e^{-2\\alpha z}$ ile azalır; enerji korunumu doğrudan $\\alpha = P_L(z) / [2P(z)]$ formülünü verir.',
      html: `
        <h4>Enerji Korunumundan $\\alpha$ Hesabı</h4>
        <p>$+z$ yönünde ilerleyen $V(z) = V_0 e^{-(\\alpha + j\\beta)z}$ ve $I(z) = (V_0/Z_0)e^{-(\\alpha + j\\beta)z}$ dalgasının herhangi bir $z$ kesitinden geçirdiği zamanda-ortalama güç:</p>
        $$P(z) = \\frac{1}{2}\\mathfrak{Re}[V(z)I^*(z)] = \\frac{V_0^2}{2|Z_0|^2} R_0\\, e^{-2\\alpha z} \\qquad (8\\text{-}56)$$
        <p>Enerjinin korunumu gereği, gücün mesafeyle azalma hızı ($-\\partial P / \\partial z$), birim uzunluk başına harcanan ısı kaybı gücü $P_L(z)$'ye eşit olmalıdır:</p>
        $$P_L(z) = -\\frac{\\partial P(z)}{\\partial z} = 2\\alpha P(z) \\quad \\Longrightarrow \\quad \\alpha = \\frac{P_L(z)}{2P(z)} \\quad (\\text{Np/m}) \\qquad (8\\text{-}57)$$

        <div class="cards-grid-2">
          <div class="info-card">
            <div class="info-tag">Genel Kayıplı Hat (Örnek 8-2a)</div>
            <p>Birim uzunlukta seri $R$'de $\\frac{1}{2}|I|^2 R$ ve paralel $G$'de $\\frac{1}{2}|V|^2 G$ gücü harcanır:</p>
            $$\\alpha = \\frac{1}{2R_0}\\left(R + G|Z_0|^2\\right) \\quad (8\\text{-}59)$$
          </div>
          <div class="info-card">
            <div class="info-tag">Düşük Kayıplı Hat ($Z_0 \\cong R_0 = \\sqrt{L/C}$)</div>
            <p>İletken kaybı ($\\alpha_c$) ve dielektrik kaybı ($\\alpha_d$) terimleri birbirinden temizce ayrılır:</p>
            $$\\alpha \\cong \\frac{1}{2}\\left(R\\sqrt{\\frac{C}{L}} + G\\sqrt{\\frac{L}{C}}\\right) \\quad (8\\text{-}60)$$
          </div>
        </div>
        <p class="dim-note">Birim hatırlatması: $1\\text{ Np} = 20\\log_{10} e \\approx 8.686\\text{ dB}$ (çünkü güçte $e^{-2\\alpha z}$ için $10\\log_{10}(e^2) = 8.686\\text{ dB/Np}$).</p>
      `,
      quiz: {
        question: 'Eş. (8-57)\'deki α = P_L(z) / [2 P(z)] formülünün paydasındaki "2" çarpanı nereden gelmektedir?',
        options: [
          'İletim hattının iki iletkenli olmasından',
          'Gerilim ve akım e^{-αz} ile azalırken gücün V·I* çarpımı nedeniyle e^{-2αz} ile azalmasının türevinden',
          'Ortalama güçteki 1/2 fazör katsayısından',
          'Yansıyan dalganın eklenmesinden'
        ],
        correctIndex: 1,
        explanation: 'P(z) ∝ e^{-2αz} olduğundan -∂P(z)/∂z = 2α P(z) = P_L(z) olur; 1/2 fazör katsayısı hem P(z) hem P_L(z) içinde zaten sadeleşmiştir.'
      }
    },

    {
      id: 'sec-8-5',
      code: '8-5',
      title: 'Sonlu İletim Hatları, Yükten Uzaklık z\' ve Giriş Empedansı Z_i',
      pdfPages: 's. 353–356',
      readTime: '7 dk',
      relatedExamples: ['8-3'],
      coreIdea: 'Sonlu $\\ell$ uzunluklu bir hat $Z_L \\neq Z_0$ ile sonlandırıldığında sınır koşulunu sağlamak için yükten yansıma doğar; kaynaktan görülen hat bütünüyle tek bir $Z_i$ giriş empedansına eşdeğerdir.',
      html: `
        <h4>$z$ (Kaynaktan) vs $z' = \\ell - z$ (Yükten) Koordinat Sistemi (Şekil 8-4)</h4>
        <p> Uzunluğu $\\ell$, öz empedansı $Z_0$ olan hat $z = 0$'da $(V_g, Z_g)$ kaynağına, $z = \\ell$'de $Z_L$ yüküne bağlı olsun. Yükteki $V_L / I_L = Z_L$ sınır koşulu, $Z_L = Z_0$ olmadığı sürece <strong>yansıyan dalga</strong> olmadan sağlanamaz!</p>
        <p>Denklemlerde hep $(\\ell - z)$ farkı çıktığı için <strong>yükten kaynağa doğru ölçülen uzaklık</strong> $z' = \\ell - z$ tanımlanır ($z'=0$ yük ucu, $z'=\\ell$ kaynak giriş ucu). Hiperbolik fonksiyonlarla hat üzerindeki gerilim, akım ve yerel empedans:</p>
        $$V(z') = I_L(Z_L \\cosh\\gamma z' + Z_0 \\sinh\\gamma z') \\quad (8\\text{-}74), \\qquad I(z') = \\frac{I_L}{Z_0}(Z_L \\sinh\\gamma z' + Z_0 \\cosh\\gamma z') \\quad (8\\text{-}75)$$
        $$Z(z') = \\frac{V(z')}{I(z')} = Z_0 \\frac{Z_L + Z_0 \\tanh\\gamma z'}{Z_0 + Z_L \\tanh\\gamma z'} \\quad (\\Omega) \\qquad (8\\text{-}77)$$

        <div class="cards-grid-2">
          <div class="info-card">
            <div class="info-tag">Genel (Kayıplı) Giriş Empedansı ($z' = \\ell$)</div>
            $$Z_i = Z_0 \\frac{Z_L + Z_0 \\tanh\\gamma\\ell}{Z_0 + Z_L \\tanh\\gamma\\ell} \\qquad (8\\text{-}78)$$
            <p>Kaynak ucundaki gerilim ve akım için tüm hat sökülüp yerine tek bir $Z_i$ bağlanabilir (Şekil 8-5): $V_i = \\dfrac{Z_i}{Z_g + Z_i}V_g$.</p>
          </div>
          <div class="info-card">
            <div class="info-tag">Kayıpsız Hat Giriş Empedansı ($\\gamma = j\\beta, Z_0 = R_0$)</div>
            $$Z_i = R_0 \\frac{Z_L + jR_0 \\tan\\beta\\ell}{R_0 + jZ_L \\tan\\beta\\ell} \\qquad (8\\text{-}79)$$
            <p>Burada $\\tanh(j\\beta\\ell) = j\\tan\\beta\\ell$ özdeşliği kullanılmıştır. $\\tan\\beta\\ell$ periyodik olduğundan $Z_i$ her $\\lambda/2$'de bir kendini tekrarlar!</p>
          </div>
        </div>

        <div class="callout callout-tip">
          <strong>Uyumlu Hat ($Z_L = Z_0$):</strong> Eş. (8-78)'de $Z_L = Z_0$ koyarsanız pay ve payda sadeleşir; hat uzunluğu $\\ell$ ne olursa olsun <strong>$Z_i = Z_0$</strong> olur! Kaynak açısından uyumlu sonlandırılmış sonlu bir hat, sonsuz uzunluktaki bir hatla tamamen aynı davranır.
        </div>
      `,
      quiz: {
        question: '50 Ω öz empedanslı kayıpsız bir hat, Z_L = 50 Ω uyumlu bir yük ile sonlandırılmıştır. Hattın uzunluğu 3.7 m\'den 12.4 m\'ye çıkarılırsa giriş empedansı Z_i nasıl değişir?',
        options: [
          'Uzunlukla doğru orantılı artar',
          'Hiç değişmez; Z_L = Z_0 uyumlu durumda Z_i hattın uzunluğundan bağımsız olarak daima 50 Ω\'dur',
          'Kapasitif hale gelir',
          'Sıfıra düşer'
        ],
        correctIndex: 1,
        explanation: 'Uyumlu hatta (Z_L = Z_0) yansıma yoktur; Eş. (8-78) ve (8-79)\'da Z_i = Z_0 = 50 Ω sabit kalır.'
      }
    },

    {
      id: 'sec-8-5-1',
      code: '8-5.1 & 8-5.2',
      title: 'Açık/Kısa Devre Hatlar (UHF Reaktansları) ve Giriş Ölçümleri',
      pdfPages: 's. 356–360',
      readTime: '7 dk',
      labType: 'open-short',
      relatedExamples: ['8-3', '8-4'],
      coreIdea: 'UHF (300 MHz – 3 GHz) bölgesinde bobin ve kondansatör yapmak yerine kısa/açık devre hat parçaları kullanılır; üstelik herhangi bir bilinmeyen kablonun $Z_0$ ve $\\gamma$ değerleri açık ve kısa devre giriş ölçümlerinden ($Z_0 = \\sqrt{Z_{io}Z_{is}}$) şıp diye bulunur!',
      html: `
        <h4>UHF Frekanslarında Devre Elemanı Olarak İletim Hattı Parçaları</h4>
        <div class="cards-grid-2">
          <div class="info-card">
            <div class="info-tag">A. Açık-Devre Kayıpsız Hat ($Z_L \\to \\infty$)</div>
            $$Z_{io} = jX_{io} = -jR_0 \\cot\\beta\\ell \\qquad (8\\text{-}80)$$
            <ul>
              <li>Tümüyle reaktiftir ($\\cot\\beta\\ell$ işaretine göre kapasitif veya endüktif!).</li>
              <li><strong>Çok kısa hat ($\\beta\\ell \\ll 1$):</strong> $Z_{io} \\cong -j\\dfrac{1}{\\omega(C\\ell)}$ → $C\\ell$ Faradlık <strong>kondansatör</strong>!</li>
              <li><em>Pratik uyarı:</em> Açık uçtan uzaya ışıma ve komşu devrelere bağlaşım nedeniyle pratikte nadiren tercih edilir.</li>
            </ul>
          </div>
          <div class="info-card">
            <div class="info-tag">B. Kısa-Devre Kayıpsız Hat ($Z_L = 0$)</div>
            $$Z_{is} = jX_{is} = jR_0 \\tan\\beta\\ell \\qquad (8\\text{-}82)$$
            <ul>
              <li><strong>Çok kısa hat ($\\beta\\ell \\ll 1$):</strong> $Z_{is} \\cong j\\omega(L\\ell)$ → $L\\ell$ Henrylik <strong>bobin (endüktans)</strong>!</li>
              <li><strong>Çeyrek-dalga mucizesi ($\\ell = \\lambda/4, \\beta\\ell = \\pi/2$):</strong> $\\tan(\\pi/2) \\to \\infty$ olduğundan <strong>çeyrek-dalga kısa devre hat girişte AÇIK DEVRE gibi davranır!</strong></li>
            </ul>
          </div>
        </div>

        <h4>8-5.2 Bilinmeyen Bir Kablonun $Z_0$ ve $\\gamma$'sını Laboratuvarda Ölçmek</h4>
        <p>Genel (kayıplı veya kayıpsız) $\\ell$ uzunluklu bir hattın ucu açıkken $Z_{io} = Z_0 \\coth\\gamma\\ell$ (8-84a) ve kısa devreyken $Z_{is} = Z_0 \\tanh\\gamma\\ell$ (8-84b) ölçülürse, ikisinin çarpımı ve bölümü bize hattın kimliğini verir:</p>
        $$Z_0 = \\sqrt{Z_{io} Z_{is}} \\quad (\\Omega) \\qquad (8\\text{-}85), \\qquad\\qquad \\gamma = \\frac{1}{\\ell}\\tanh^{-1}\\!\\sqrt{\\frac{Z_{is}}{Z_{io}}} \\quad (\\text{m}^{-1}) \\qquad (8\\text{-}86)$$
        <p class="dim-note">Kayıpsız hatta $\\gamma = j\\beta$ olduğundan $\\tanh^{-1}(j u) = j\\tan^{-1}(u)$ kullanılır; $\\tan^{-1}$ çok değerli olduğu için hattın kaç $\\lambda/4$ aralığında olduğuna dikkat edilir (bkz. Örnek 8-4).</p>
      `,
      quiz: {
        question: 'Kayıpsız bir kısa-devre iletim hattının uzunluğu λ/4 < ℓ < λ/2 aralığında (örneğin ℓ = 0.30λ, Örnek 8-4b gibi) seçilirse giriş empedansı nasıl davranır?',
        options: [
          'Kısa devre olduğu için her uzunlukta endüktif kalır',
          'βℓ açısı 90° ile 180° arasında olduğundan tan(βℓ) < 0 olur ve kısa-devre hat girişte KAPASİTİF reaktans (-j|X_is|) gösterir!',
          'Tamamen omik direnç gibi davranır',
          'Sıfır empedans gösterir'
        ],
        correctIndex: 1,
        explanation: '0 < ℓ < λ/4 için endüktif olan kısa-devre hat, ℓ = λ/4\'te açık devreye dönüşür ve λ/4 < ℓ < λ/2 bölgesinde tan(βℓ) negatif olduğu için kapasitif reaktans gösterir!'
      }
    },

    {
      id: 'sec-8-5-3',
      code: '8-5.3',
      title: 'Yansıma Katsayısı Γ, Duran-Dalga Oranı (SWR) ve Yarıklı Hat Labı',
      pdfPages: 's. 360–365',
      readTime: '8 dk',
      labType: 'slotted-line',
      relatedExamples: ['8-5', '8-6'],
      coreIdea: 'Yükteki gerilim yansıma katsayısı $\\Gamma = (Z_L - Z_0)/(Z_L + Z_0)$ gelen ve yansıyan dalgaların girişimini belirler; yarıklı hatta ölçülen $S = |V_{\\max}|/|V_{\\min}|$ ve ilk minimum konumu $z\'_m$, yüksek frekansta bilinmeyen yükü doğrudan ortaya çıkarır.',
      html: `
        <h4>Gerilim Yansıma Katsayısı $\\Gamma$ ve Duran-Dalga Oranı $S$ (SWR)</h4>
        <p>Yükte ($z'=0$) yansıyan gerilim fazörünün gelen gerilim fazörüne oranı <strong>gerilim yansıma katsayısıdır</strong>:</p>
        $$\\Gamma = \\frac{Z_L - Z_0}{Z_L + Z_0} = |\\Gamma| e^{j\\theta_\\Gamma} \\quad (|\\Gamma| \\le 1) \\qquad (8\\text{-}88)$$
        <p><em>Dikkat:</em> Eş. (8-89) gereği <strong>akım yansıma katsayısı, gerilim yansıma katsayısının negatifidir ($-\\Gamma$)!</strong> Örneğin kısa devrede ($Z_L=0$) gerilim yansıma katsayısı $\\Gamma = -1$ iken akım yansıma katsayısı $+1$'dir (kısa devrede gerilim sıfır, akım iki kat maksimumdur!).</p>

        $$S = \\frac{|V_{\\max}|}{|V_{\\min}|} = \\frac{1 + |\\Gamma|}{1 - |\\Gamma|} \\qquad (8\\text{-}90), \\qquad\\qquad |\\Gamma| = \\frac{S - 1}{S + 1} \\qquad (8\\text{-}91)$$

        <div class="cards-grid-3">
          <div class="info-card">
            <div class="info-tag">Sınır Değerler</div>
            <ul>
              <li><strong>Uyumlu yük ($Z_L = Z_0$):</strong> $\\Gamma = 0, \\; S = 1$ (Duran dalga yok!).</li>
              <li><strong>Tam yansıma ($Z_L = 0, \\infty$ veya saf reaktif):</strong> $|\\Gamma| = 1, \\; S \\to \\infty$.</li>
              <li>Desibel cinsinden: $S_{\\text{dB}} = 20\\log_{10} S$.</li>
            </ul>
          </div>
          <div class="info-card">
            <div class="info-tag">Minimum &amp; Maksimum Konumları</div>
            <ul>
              <li>Ardışık iki $V_{\\min}$ (veya iki $V_{\\max}$) arası uzaklık: <strong>$\\lambda / 2$</strong>.</li>
              <li>Komşu $V_{\\max}$ ile $V_{\\min}$ arası uzaklık: <strong>$\\lambda / 4$</strong>.</li>
              <li>İlk gerilim minimumu ($z'_m$): $\\theta_\\Gamma - 2\\beta z'_m = -\\pi$.</li>
            </ul>
          </div>
          <div class="info-card">
            <div class="info-tag">Omik Yük ve Geçici Rejim Notları</div>
            <ul>
              <li>Saf direnç yükte $R_L > R_0$ ise yükte $V_{\\max}$ ($\\theta_\\Gamma = 0$); $R_L < R_0$ ise yükte $V_{\\min}$ ($\\theta_\\Gamma = \\pi$) oluşur.</li>
              <li>Kaynak $t=0$'da açıldığında durgun duruma $Z_L=Z_0$ ise $t_1 = \\ell/u_p$ anında; $Z_L \\neq Z_0$ ve $Z_g = Z_0$ ise $2t_1$ anında ulaşılır!</li>
            </ul>
          </div>
        </div>
      `,
      quiz: {
        question: 'Kayıpsız bir iletim hattı üzerinde yarıklı hat probuyla ardışık iki gerilim minimumu arasındaki uzaklık 18 cm ölçülmüştür. Hattaki dalga boyu λ ve bir gerilim minimumu ile hemen yanındaki gerilim maksimumu arasındaki uzaklık nedir?',
        options: [
          'λ = 18 cm, V_min–V_max arası = 9 cm',
          'λ = 36 cm, V_min–V_max arası = 9 cm',
          'λ = 72 cm, V_min–V_max arası = 18 cm',
          'λ = 36 cm, V_min–V_max arası = 18 cm'
        ],
        correctIndex: 1,
        explanation: 'Ardışık iki minimum arası λ/2 = 18 cm olduğundan λ = 36 cm\'dir. Komşu V_min ile V_max arası ise λ/4 = 9 cm\'dir.'
      }
    },

    {
      id: 'sec-8-6',
      code: '8-6 & 8-6.1',
      title: 'Smith Grafiği, Sabit-r / Sabit-x Çemberleri ve Admitans Dönüşümü',
      pdfPages: 's. 366–377',
      readTime: '9 dk',
      relatedExamples: ['8-7', '8-8', '8-9', '8-10'],
      coreIdea: 'P. H. Smith\'in 1939\'da geliştirdiği grafik, bütün sağ-yarı empedans düzlemini ($r \\ge 0$) $\\Gamma = (z-1)/(z+1)$ dönüşümüyle $|\\Gamma| \\le 1$ birim çemberinin içine büker: hat boyunca ilerlemek karmaşık bölme işlemi yerine çember üzerinde pergel döndürmeye dönüşür!',
      html: `
        <h4>Normlama ve $\\Gamma$-Düzlemindeki İki Dik Çember Ailesi</h4>
        <p>Yük empedansı önce öz direnç $R_0 = \\sqrt{L/C}$ ile normlanır: $z_L = Z_L / R_0 = r + jx$ (birimsiz). $\\Gamma = \\Gamma_r + j\\Gamma_i = (z_L - 1)/(z_L + 1)$ bağıntısı ters çevrilip reel ve sanal kısımlar ayrıldığında iki ortogonal (her yerde birbirine dik) çember ailesi doğar:</p>

        <div class="cards-grid-2">
          <div class="info-card">
            <div class="info-tag">1. Sabit-$r$ (Direnç) Çemberleri — Eş. (8-104)</div>
            $$\\left(\\Gamma_r - \\frac{r}{1+r}\\right)^2 + \\Gamma_i^2 = \\left(\\frac{1}{1+r}\\right)^2$$
            <ul>
              <li>Merkez: $\\left(\\dfrac{r}{1+r},\\, 0\\right)$, Yarıçap: $\\dfrac{1}{1+r}$.</li>
              <li><strong>Tümü $(1,0)$ noktasından geçer!</strong></li>
              <li>En büyüğü $r = 0$ birim çemberidir ($|\\Gamma| = 1$).</li>
            </ul>
          </div>
          <div class="info-card">
            <div class="info-tag">2. Sabit-$x$ (Reaktans) Çemberleri — Eş. (8-105)</div>
            $$(\\Gamma_r - 1)^2 + \\left(\\Gamma_i - \\frac{1}{x}\\right)^2 = \\left(\\frac{1}{x}\\right)^2$$
            <ul>
              <li>Merkez: $\\left(1,\\, \\dfrac{1}{x}\\right)$, Yarıçap: $\\dfrac{1}{|x|}$; tümü $(1,0)$'dan geçer.</li>
              <li><strong>Üst yarı ($\\Gamma_i > 0$):</strong> $x > 0$ (Endüktif reaktans).</li>
              <li><strong>Alt yarı ($\\Gamma_i < 0$):</strong> $x < 0$ (Kapasitif reaktans).</li>
            </ul>
          </div>
        </div>

        <h4>Smith Grafiği Üzerinde 5 Altın Kural</h4>
        <ol>
          <li><strong>Kutup Noktaları (Empedans Grafiğinde):</strong> Tam merkez $O(0,0) \\to z = 1+j0$ (uyumlu yük, $S=1$). En sol uç $P_{sc}(-1,0) \\to z = 0$ (kısa devre, $\\text{WTG} = 0.00\\lambda$). En sağ uç $P_{oc}(+1,0) \\to z \\to \\infty$ (açık devre, $\\text{WTG} = 0.25\\lambda$).</li>
          <li><strong>$|\\Gamma|$ ve SWR Okuması:</strong> Merkez $O$'dan $z_L$ noktasına çizilen uzaklık $|\\Gamma|$'dır. Bu yarıçaplı $|\\Gamma|$-çemberinin sağ pozitif reel ekseni ($OP_{oc}$) kestiği $P_M$ noktasındaki $r$ değeri doğrudan <strong>duran-dalga oranı $S$'ye eşittir ($r_{P_M} = S$)!</strong> Sol negatif reel ekseni kestiği $P_m$ noktası ise $V_{\\min}$ konumunu gösterir.</li>
          <li><strong>Hat Boyunca Dönüş:</strong> Yükten kaynağa doğru $z'$ kadar gitmek fazdan $2\\beta z' = 4\\pi z'/\\lambda$ çıkarır → $|\\Gamma|$ sabit kalır ve <strong>saat yönünde ("Kaynağa doğru dalga boyları" dış ölçeği)</strong> dönülür! Yarım dalga boyu ($\\Delta z' = \\lambda/2$) tam bir turdur ($360^\\circ$) ve empedansı değiştirmez.</li>
          <li><strong>Çeyrek-Dalga Dönüştürücü ve Çap Karşısı Admitans ($z \\leftrightarrow y$):</strong> $\\ell = \\lambda/4$ hat empedans eviricidir: $Z_i = R_0^2 / Z_L$ (8-111) yani $y_L = 1/z_L = g + jb$. $\\lambda/4$ hareket Smith grafiğinde $180^\\circ$ dönüş olduğundan, <strong>$z$ ve $y$ noktaları $|\\Gamma|$-çemberi üzerinde orijin $O$'ya göre çap karşısı zıt noktalardır!</strong></li>
          <li><strong>Admitans Grafiği Olarak Kullanım:</strong> Tüm grafiği $y = g + jb$ admitans grafiği olarak okuduğumuzda roller yer değiştirir: <strong>en sol uç açık devre ($y=0$), en sağ uç ise kısa devredir ($P_{sc}, y \\to \\infty, \\text{WTG}=0.250\\lambda$)!</strong></li>
        </ol>

        <div class="callout callout-tip">
          <strong>Canlı Deneyim:</strong> Sol menüdeki <strong>🧭 VNA &amp; Smith Tezgâhı</strong> sekmesine tıklayarak tam ekran etkileşimli Smith grafiğinde dilediğiniz noktayı sürükleyebilir, $|\\Gamma|$ çemberini ve $z \\leftrightarrow y$ çap kirişini canlı görebilirsiniz!
        </div>
      `,
      quiz: {
        question: 'Smith empedans grafiğinde bir yük noktası işaretlenip merkez O etrafında |Γ|-çemberi çizildiğinde çember pozitif reel ekseni r = 3.2 noktasında kesiyor. Hattın duran-dalga oranı S ve yarım dalga boyu (0.5λ) kaynağa doğru gidildiğindeki normlanmış empedansı nedir?',
        options: [
          'S = 1.6 ve empedans sıfırlanır',
          'S = 3.2 ve 0.5λ tam bir tur (360°) olduğundan normlanmış empedans başlangıçtaki z_L değerinin birebir aynısıdır',
          'S = 3.2 ve empedans 1/z_L olur',
          'S = 6.4 ve empedans reel olur'
        ],
        correctIndex: 1,
        explanation: '|Γ|-çemberinin pozitif reel eksen (P_M) kesişimindeki r değeri doğrudan S = 3.2\'dir. 0.5λ ilerlemek Smith grafiğinde 360° tam dönüş olduğundan aynı noktaya geri dönülür!'
      }
    },

    {
      id: 'sec-8-7',
      code: '8-7',
      title: 'İletim Hatları ile Empedans Uyumlama: Tek-Saplama Yöntemi',
      pdfPages: 's. 377–382',
      readTime: '8 dk',
      relatedExamples: ['8-11'],
      coreIdea: 'Yükten uygun $d$ uzaklığına paralel bir kısa-devre saplama bağlayarak önce hat admitansının reel kısmını $1$\'e ($y_B = 1 + jb_B$, yani $g=1$ çemberine) getirir, ardından saplama uzunluğu $\\ell$ ile sanal kısmı ($y_s = -jb_B$) sıfırlarız!',
      html: `
        <h4>Neden Empedans Uyumlama ve Neden Paralel Kısa-Devre Saplama?</h4>
        <p>Radyo ve mikrodalga sistemlerinde kaynaktan yüke maksimum güç aktarmak, hat kayıplarını azaltmak ve bilgi sinyallerini bozan yansıma ekolarını yok etmek ($S = 1$) için yük hatta uyumlanmalıdır.</p>
        <ul>
          <li><strong>Neden Admitans ($y = g + jb$)?</strong> Saplama ana hatta <strong>paralel</strong> bağlanır (Şekil 8-12); paralel kollarda empedanslar değil <strong>admitanslar doğrudan toplanır:</strong> $Y_i = Y_B + Y_s = Y_0 \\iff y_i = y_B + y_s = 1 + j0$ (8-114, 8-115).</li>
          <li><strong>Neden Açık-Devre Değil de Kısa-Devre Saplama?</strong> Açık uçtan ışıma ve çevreyle bağlaşım nedeniyle gerçek sonsuz empedans elde etmek zordur. Oysa koaksiyel veya iki-telli bir hatta kayar bir kısa-devre pistonuyla (<em>saplama ayarlayıcı</em>) $\\ell$ uzunluğunu ince ayarlamak çok kolaydır!</li>
        </ul>

        <div class="formula-derivation-card">
          <div class="fd-step">
            <span class="fd-num">1</span>
            <div>
              <strong>Yük Admitansına Geç ($P_1 \\to P_2$):</strong>
              $z_L = Z_L/R_0$ noktasını ($P_1$) işaretle, $|\\Gamma|$-çemberini çiz ve orijin $O$'dan çap karşısına geçerek $y_L$ noktasını ($P_2$) ve çeperdeki WTG değerini bul. (Bundan sonra grafiği <strong>admitans grafiği</strong> olarak oku!)
            </div>
          </div>
          <div class="fd-step">
            <span class="fd-num">2</span>
            <div>
              <strong>$g = 1$ Çemberini Yakala ($y_B = 1 \\pm jb_B$):</strong>
              Kayıpsız kısa-devre saplama yalnızca saf sanal süseptans ($y_s = -jb_B$) üretebilir. Bu yüzden saplama bağlantı noktasında yük tarafının normlanmış reel iletkenliği mutlaka $g = 1$ olmalıdır! $|\\Gamma|$-çemberi, <strong>$g = 1$ çemberini iki noktada keser:</strong> $P_3(1 + jb_{B1})$ ve $P_4(1 + jb_{B2})$.
            </div>
          </div>
          <div class="fd-step">
            <span class="fd-num">3</span>
            <div>
              <strong>Saplama Konumlarını Hesapla ($d_1, d_2$):</strong>
              $P_2$ ($y_L$)'den saat yönünde ("kaynağa doğru") $P_3$'e ve $P_4$'e gidilen dalga boyu farkları iki geçerli saplama konumunu verir ($d_1$ ve $d_2$).
            </div>
          </div>
          <div class="fd-step">
            <span class="fd-num">4</span>
            <div>
              <strong>Sanal Kısmı Yok Edecek Saplama Uzunluklarını Bul ($\\ell_1, \\ell_2$):</strong>
              Admitans grafiğinin <strong>en sağındaki kısa-devre noktası $P_{sc}$ ($\\text{WTG} = 0.250\\lambda$)</strong>'dan başlayarak dış çember ($g=0$) üzerinde saat yönünde $y_{s1} = -jb_{B1}$ ve $y_{s2} = -jb_{B2}$ noktalarına gidilen mesafeler $\\ell_1$ ve $\\ell_2$ saplama uzunluklarını verir!
            </div>
          </div>
        </div>

        <div class="callout callout-warn">
          <strong>Pratik Mühendislik Notları (s. 380–381):</strong>
          <ul>
            <li>Başka fiziksel kısıt yoksa her zaman <strong>daha kısa uzunluk veren çözüm</strong> tercih edilir (daha düşük kayıp ve daha geniş bant genişliği).</li>
            <li>Saplama ile kaynak arasındaki ana besleme hattında $S = 1.00$ olurken, <strong>saplama ile yük arasındaki $d$ bölgesinde duran dalga varlığını sürdürür!</strong></li>
            <li>Tek-saplama uyumlama <strong>frekans-duyarlıdır</strong>; çalışma frekansı değişirse $d/\\lambda$ ve $\\ell/\\lambda$ değişeceğinden uyum bozulur.</li>
          </ul>
        </div>
      `,
      quiz: {
        question: 'Smith grafiğini bir ADMITANS grafiği olarak kullanarak kısa-devre saplama uzunluğu ℓ hesaplanırken çeperde hangi noktadan (ve hangi WTG değerinden) saat yönünde yürümeye başlanır?',
        options: [
          'En soldaki (-1, 0) noktasından (WTG = 0.000λ)',
          'Tam merkezdeki O(0, 0) noktasından',
          'En sağdaki (+1, 0) P_sc kısa-devre noktasından (y → ∞, WTG = 0.250λ)',
          'Üst tepe (0, +1) noktasından (WTG = 0.125λ)'
        ],
        correctIndex: 2,
        explanation: 'Kısa devrede Z = 0 yani admitans Y → ∞ olur. Admitans grafiğinde sonsuz iletkenlik noktası en sağdaki (+1, 0) noktasıdır (P_sc, WTG = 0.250λ)!'
      }
    }
  ];

  // =========================================================================
  // BÖLÜM 7 (DÜZLEM DALGA) ↔ BÖLÜM 8 (İLETİM HATTI) İKİZLİK KÖPRÜSÜ
  // =========================================================================
  const dualityPairs = [
    {
      id: 'd1',
      ch7: 'Elektrik Alan Fazörü $E_x(z)$ (V/m)',
      ch8: 'Hat Gerilim Fazörü $V(z)$ (V)',
      why: 'TEM dalgada iletkenler arası gerilim enine elektrik alanın çizgi integralidir.'
    },
    {
      id: 'd2',
      ch7: 'Manyetik Alan Fazörü $H_y(z)$ (A/m)',
      ch8: 'Hat Akım Fazörü $I(z)$ (A)',
      why: 'İletkenden akan akım, yüzeyi çevreleyen enine manyetik alanın kapalı çizgi integralidir.'
    },
    {
      id: 'd3',
      ch7: 'Manyetik Geçirgenlik $\\mu$ (H/m)',
      ch8: 'Birim Uzunluk Seri Endüktansı $L$ (H/m)',
      why: 'Faraday yasasındaki $j\\omega\\mu H$ terimi Telgrafçı denkleminde $j\\omega L I$ seri gerilim düşümüne karşılık gelir.'
    },
    {
      id: 'd4',
      ch7: 'Elektriksel Geçirgenlik $\\epsilon$ (F/m)',
      ch8: 'Birim Uzunluk Paralel Kapasitansı $C$ (F/m)',
      why: 'Yer değiştirme akımı yoğunluğu $j\\omega\\epsilon E$, iletkenler arası paralel $j\\omega C V$ akımına karşılık gelir ($LC = \\mu\\epsilon$).'
    },
    {
      id: 'd5',
      ch7: 'Ortam İletkenliği $\\sigma$ (S/m)',
      ch8: 'Birim Uzunluk Paralel İletkenliği $G$ (S/m)',
      why: 'Dielektrik ortamdaki kaçak iletim akımı yoğunluğu $\\sigma E$, hatta paralel $G V$ kaçak akımını oluşturur ($G/C = \\sigma/\\epsilon$).'
    },
    {
      id: 'd6',
      ch7: 'Ortam Öz Empedansı $\\eta = \\sqrt{\\dfrac{j\\omega\\mu}{\\sigma + j\\omega\\epsilon}}$',
      ch8: 'Hat Öz Empedansı $Z_0 = \\sqrt{\\dfrac{R + j\\omega L}{G + j\\omega C}}$',
      why: 'İleri yönde yayılan dalganın $E^+/H^+ = \\eta$ oranı, iletim hattında $V^+/I^+ = Z_0$ oranıdır.'
    },
    {
      id: 'd7',
      ch7: 'Dik Geliş Yansıma Katsayısı $\\Gamma = \\dfrac{\\eta_2 - \\eta_1}{\\eta_2 + \\eta_1}$',
      ch8: 'Yük Yansıma Katsayısı $\\Gamma = \\dfrac{Z_L - Z_0}{Z_L + Z_0}$',
      why: 'İkinci ortamın öz empedansı $\\eta_2$ yerine sonlandırma yük empedansı $Z_L$ geçer!'
    },
    {
      id: 'd8',
      ch7: 'Poynting Güç Yoğunluğu $\\mathcal{P}_{av} = \\frac{1}{2}\\mathfrak{Re}[E\\,H^*]$ (W/m²)',
      ch8: 'İletilen Ortalama Güç $P_{av} = \\frac{1}{2}\\mathfrak{Re}[V\\,I^*]$ (W)',
      why: 'Kesit alanı üzerinden integre edilen Poynting vektörü doğrudan hattın taşıdığı $P_{av}$ gücünü verir.'
    }
  ];

  // =========================================================================
  // 24 YÜKSEK VERİMLİ KAVRAM KARTI (Yalnızca Bölüm 8 Konu Anlatımı & Notlar)
  // =========================================================================
  const flashcards = [
    {
      id: 'fc1',
      tag: '8-1 Genel',
      q: 'Tümyönlü (ışıma yapan) bir kaynaktan noktadan-noktaya güç iletimi neden verimsizdir?',
      a: 'Uzak mesafelerde toplam güç çok büyük bir küre yüzeyine ($4\\pi R^2$) yayıldığından alıcıya düşen güç yoğunluğu çok küçülür. İletim hatları enerjiyi TEM dalga olarak kılavuzlar.'
    },
    {
      id: 'fc2',
      tag: '8-2 Model',
      q: 'Olağan elektrik devreleri ile iletim hatları arasındaki en temel fiziksel fark nedir?',
      a: 'Olağan devrelerin boyutu $\\lambda$\'dan çok küçüktür (toplu parametreler, duran dalga yok). İletim hatları $\\lambda$ ile kıyaslanabilir veya daha uzundur (dağıtılmış $R,L,G,C$ parametreleri ve duran dalgalar vardır).'
    },
    {
      id: 'fc3',
      tag: '8-3 Tuzak',
      q: 'Bir iletim hattında seri direnç $R$ ile paralel iletkenlik $G$ birbirinin tersi midir ($R = 1/G$)?',
      a: 'KESİNLİKLE HAYIR! $R$ metal iletkenlerin seri omik direncidir ($\\sigma_c$\'ye bağlı, $\\Omega/\\text{m}$); $G$ ise iki iletken arasındaki dielektrik yalıtkanın kaçak iletkenliğidir ($\\sigma$\'ya bağlı, $\\text{S/m}$).'
    },
    {
      id: 'fc4',
      tag: '8-3 Evrensel',
      q: 'Homojen $(\\mu, \\epsilon, \\sigma)$ ortamındaki tüm iki-iletkenli TEM hatlarda $L, C, G$ arasındaki iki evrensel bağıntı nedir?',
      a: '$$LC = \\mu\\epsilon \\quad \\text{ve} \\quad \\frac{G}{C} = \\frac{\\sigma}{\\epsilon}$$ Geometri ne olursa olsun $C$ biliniyorsa $L$ ve $G$ hemen bulunur!'
    },
    {
      id: 'fc5',
      tag: '8-3 TEM',
      q: 'Seri direnci sıfır olmayan ($R > 0$) kayıplı bir iletim hattındaki dalga neden tam TEM değildir?',
      a: 'İletkenler mükemmel olmadığında yüzeylerinde akım yönünde ($z$ yönünde) sıfırdan farklı teğetsel elektrik alanı ($E_z \\neq 0$) oluşur; dalga yarı-TEM olur.'
    },
    {
      id: 'fc6',
      tag: '8-3.1 Şerit',
      q: 'Üç-plakalı hattın (stripline) öz empedansı ve alan yapısı mikroşerit hatta göre nasıldır?',
      a: 'İki toprak düzlemi arasına gömüldüğünden parazitik saçaklanma alanlarını büyük ölçüde azaltır ve öz empedansı karşılık gelen tek-topraklı şerit hattın yarısıdır.'
    },
    {
      id: 'fc7',
      tag: '8-4 İşaret',
      q: '$-z$ yönünde ilerleyen (yansıyan) dalgada gerilim ve akım genlikleri arasındaki bağıntı nedir?',
      a: '$$\\frac{V_0^-}{I_0^-} = -Z_0 \\quad \\left(\\text{İleri dalgada } \\frac{V_0^+}{I_0^+} = +Z_0\\right)$$ Bu eksi işareti akım yansıma katsayısının $-\\Gamma$ olmasının temel nedenidir!'
    },
    {
      id: 'fc8',
      tag: '8-4 Heaviside',
      q: 'Bozulmasız (distortionless) bir iletim hattı için parametre koşulu ile $\\alpha, \\beta, u_p, Z_0$ ifadeleri nedir?',
      a: 'Koşul: $\\dfrac{R}{L} = \\dfrac{G}{C}$. Bu durumda $\\alpha = R\\sqrt{\\dfrac{C}{L}}$ (sabit), $\\beta = \\omega\\sqrt{LC}$ (lineer), $u_p = \\dfrac{1}{\\sqrt{LC}}$ (sabit) ve $Z_0 = \\sqrt{\\dfrac{L}{C}}$ (saf reel sabit).'
    },
    {
      id: 'fc9',
      tag: '8-4 Dağılma',
      q: 'Bir sinyalin iletim hattında dağılmaması (bozulmaması) için $\\alpha$ ve $\\beta$ frekansla nasıl değişmelidir?',
      a: '$\\alpha$ frekanstan bağımsız sabit olmalı, faz sabiti $\\beta$ ise $\\omega$ ile doğru orantılı (lineer) olmalıdır ki tüm frekans bileşenleri aynı $u_p = \\omega/\\beta$ hızıyla ilerlesin.'
    },
    {
      id: 'fc10',
      tag: '8-4.1 Güç',
      q: 'Kayıplı hatta birim uzunluk güç kaybı $P_L(z)$ ile ortalama güç $P(z)$\'den $\\alpha$ nasıl hesaplanır?',
      a: '$$\\alpha = \\frac{P_L(z)}{2P(z)} \\quad (\\text{Np/m})$$'
    },
    {
      id: 'fc11',
      tag: '8-5 Uyumlu',
      q: '$Z_L = Z_0$ ile sonlandırılmış $\\ell$ uzunluklu bir hattın giriş empedansı $Z_i$ nedir?',
      a: 'Hat uzunluğu $\\ell$ ne olursa olsun $Z_i = Z_0$\'dır. Yansıma yoktur ($\\Gamma = 0, S = 1$).'
    },
    {
      id: 'fc12',
      tag: '8-5.1 Kısa Hat',
      q: 'Dalga boyuna göre çok kısa ($\\beta\\ell \\ll 1$) açık-devre ve kısa-devre kayıpsız hatlar hangi devre elemanları gibi davranır?',
      a: 'Çok kısa açık-devre hat $C\\ell$ Faradlık <strong>kapasitans</strong> ($Z_{io} \\cong -j/\\omega C\\ell$); çok kısa kısa-devre hat ise $L\\ell$ Henrylik <strong>endüktans</strong> ($Z_{is} \\cong j\\omega L\\ell$) gibi davranır.'
    },
    {
      id: 'fc13',
      tag: '8-5.1 Çeyrek Dalga',
      q: 'Çeyrek-dalga boyunda ($\\ell = \\lambda/4$) kayıpsız bir kısa-devre hattın giriş empedansı nedir?',
      a: '$\\beta\\ell = \\pi/2 \\implies Z_{is} = jR_0\\tan(\\pi/2) \\to \\infty$: Girişte <strong>açık devre</strong> gibi davranır! (Genel $Z_L$ yükünde ise $Z_i = R_0^2 / Z_L$ çeyrek-dalga dönüştürücüdür).'
    },
    {
      id: 'fc14',
      tag: '8-5.2 Ölçüm',
      q: 'Açık-devre ($Z_{io}$) ve kısa-devre ($Z_{is}$) giriş ölçümlerinden $Z_0$ ve $\\gamma$ nasıl bulunur?',
      a: '$$Z_0 = \\sqrt{Z_{io} Z_{is}}, \\qquad \\gamma = \\frac{1}{\\ell}\\tanh^{-1}\\!\\sqrt{\\frac{Z_{is}}{Z_{io}}}$$'
    },
    {
      id: 'fc15',
      tag: '8-5.3 SWR',
      q: 'Gerilim yansıma katsayısı $\\Gamma$ ile duran-dalga oranı $S$ arasındaki karşılıklı dönüşüm formülleri nedir?',
      a: '$$S = \\frac{1 + |\\Gamma|}{1 - |\\Gamma|} \\quad (1 \\le S < \\infty), \\qquad |\\Gamma| = \\frac{S - 1}{S + 1} \\quad (0 \\le |\\Gamma| \\le 1)$$'
    },
    {
      id: 'fc16',
      tag: '8-5.3 Yarıklı Hat',
      q: 'Kayıpsız bir hatta ardışık iki gerilim minimumu arası uzaklık ve komşu $V_{\\max}$ ile $V_{\\min}$ arası uzaklık nedir?',
      a: 'Ardışık iki $V_{\\min}$ (veya iki $V_{\\max}$) arası <strong>$\\lambda/2$</strong>; komşu $V_{\\max}$ ile $V_{\\min}$ arası ise <strong>$\\lambda/4$</strong>\'tür.'
    },
    {
      id: 'fc17',
      tag: '8-5.3 Reel Yük',
      q: 'Saf direnç $R_L$ ile sonlandırılmış $R_0$ öz dirençli kayıpsız hatta yük ucunda ($z\'=0$) ne zaman $V_{\\max}$, ne zaman $V_{\\min}$ oluşur?',
      a: '$R_L > R_0$ ise $\\theta_\\Gamma = 0$ olup yükte <strong>$V_{\\max}$</strong>; $R_L < R_0$ ise $\\theta_\\Gamma = \\pi$ olup yükte <strong>$V_{\\min}$</strong> oluşur.'
    },
    {
      id: 'fc18',
      tag: '8-6 Smith',
      q: 'Smith empedans grafiğinde merkez $O(0,0)$, sol uç $(-1,0)$ ve sağ uç $(+1,0)$ hangi normlanmış empedansları temsil eder?',
      a: 'Merkez $O$: $z = 1+j0$ (uyumlu yük). Sol uç $P_{sc}(-1,0)$: $z = 0$ (kısa devre). Sağ uç $P_{oc}(+1,0)$: $z \\to \\infty$ (açık devre).'
    },
    {
      id: 'fc19',
      tag: '8-6 Yön',
      q: 'Smith grafiğinde yükten kaynağa doğru (artan $z\'$) ilerlemek hangi yönde dönüşe karşılık gelir ve bir tam tur kaç $\\lambda$\'dır?',
      a: '<strong>Saat yönünde</strong> dönüşe karşılık gelir ($\\phi = \\theta_\\Gamma - 4\\pi z\'/\\lambda$). Bir tam dönüş ($360^\\circ$) <strong>$0.5\\lambda$ (yarım dalga boyu)</strong> uzunluğa eşittir.'
    },
    {
      id: 'fc20',
      tag: '8-6 SWR Okuma',
      q: 'Smith empedans grafiğinde çizilen $|\\Gamma|$-çemberinden duran-dalga oranı $S$ hesap yapmadan nasıl okunur?',
      a: '$|\\Gamma|$-çemberinin pozitif reel ekseni ($OP_{oc}$, sağ yarı eksen) kestiği $P_M$ noktasından geçen $r$-çemberinin sayısal değeri doğrudan $S$\'ye eşittir ($r_{P_M} = S$).'
    },
    {
      id: 'fc21',
      tag: '8-6.1 Admitans',
      q: 'Smith grafiğinde normlanmış empedans $z_L$ noktasından normlanmış admitans $y_L = 1/z_L$ noktasına nasıl geçilir?',
      a: '$|\\Gamma|$-çemberi üzerinde orijin $O$\'ya göre <strong>çap üzerindeki tam zıt noktaya</strong> ($180^\\circ$ yani $0.25\\lambda$ uzağa) geçilir!'
    },
    {
      id: 'fc22',
      tag: '8-7 Saplama',
      q: 'Tek-saplama empedans uyumlamada neden açık-devre saplama yerine kısa-devre saplama tercih edilir?',
      a: 'Açık uçtan ışıma ve yakın devrelerle bağlaşım yüzünden gerçek sonsuz yük elde etmek zordur; ayrıca kısa-devre pistonunun konumunu kaydırarak uzunluk ayarı yapmak mekanik olarak çok kolaydır.'
    },
    {
      id: 'fc23',
      tag: '8-7 Kural',
      q: 'Paralel tek-saplama uyumlamada saplamanın bağlandığı $B\\text{-}B\'$ noktasında yük tarafı admitansı $y_B$ ve saplama admitansı $y_s$ ne olmalıdır?',
      a: 'Toplam $y_i = y_B + y_s = 1 + j0$ olması için $y_B = 1 + jb_B$ ($g=1$ çemberi üzerinde!) ve kısa-devre saplama admitansı $y_s = -jb_B$ olmalıdır.'
    },
    {
      id: 'fc24',
      tag: '8-7 Duran Dalga',
      q: 'Tek-saplama ile uyumlanmış bir hatta (1) kaynak ile saplama arasında ve (2) saplama ile yük arasında SWR nasıldır?',
      a: 'Kaynak ile saplama arasındaki ana hatta yansıma yok edilmiştir ($S = 1.00$). Ancak saplama ile yük arasındaki $d$ parçasında yük uyumsuzluğu sürdüğü için duran dalga ($S > 1$) devam eder!'
    }
  ];

  // =========================================================================
  // BÖLÜM 8 ETKİLEŞİMLİ DENKLEM HARİTASI (Eş. 8-1 .. 8-117)
  // =========================================================================
  const formulaSheet = [
    {
      group: '8-2 Genel İletim Hattı (Telgrafçı) Denklemleri',
      items: [
        {
          eqNo: '8-3 & 8-5',
          name: 'Zaman Domeni Telgrafçı Denklemleri',
          tex: '-\\frac{\\partial v}{\\partial z} = Ri + L\\frac{\\partial i}{\\partial t}, \\qquad -\\frac{\\partial i}{\\partial z} = Gv + C\\frac{\\partial v}{\\partial t}',
          note: 'Diferansiyel Δz parçasında KVL ve KCL limiti; tüm dalga şekilleri (darbe dahil) için geçerlidir.',
          examples: []
        },
        {
          eqNo: '8-8 & 8-9',
          name: 'Fazör Telgrafçı Denklemleri',
          tex: '-\\frac{dV(z)}{dz} = (R + j\\omega L)I(z), \\qquad -\\frac{dI(z)}{dz} = (G + j\\omega C)V(z)',
          note: 'Zamanda-harmonik (sinüzoidal durgun-durum) kosinüs referanslı fazörler için.',
          examples: []
        },
        {
          eqNo: '8-10..8-12',
          name: 'Dalga Denklemleri ve Yayılma Sabiti',
          tex: '\\frac{d^2 V}{dz^2} = \\gamma^2 V, \\qquad \\gamma = \\alpha + j\\beta = \\sqrt{(R + j\\omega L)(G + j\\omega C)} \\; (\\text{m}^{-1})',
          note: 'α: zayıflama sabiti (Np/m), β: faz sabiti (rad/m).',
          examples: []
        }
      ]
    },
    {
      group: '8-3 İletim Hattı Parametreleri (R, L, G, C)',
      items: [
        {
          eqNo: '8-15 & 8-16',
          name: 'Evrensel TEM Ortam Bağıntıları',
          tex: 'LC = \\mu\\epsilon, \\qquad \\frac{G}{C} = \\frac{\\sigma}{\\epsilon}',
          note: 'Homojen ortamdaki tüm iki-iletkenli TEM hatlarda geometriden bağımsız geçerlidir.',
          examples: ['8-1']
        },
        {
          eqNo: '8-17..8-22',
          name: 'Paralel-Plaka İletim Hattı (w, d)',
          tex: 'C = \\epsilon\\frac{w}{d}, \\quad L = \\mu\\frac{d}{w}, \\quad G = \\sigma\\frac{w}{d}, \\quad R = \\frac{2}{w}\\sqrt{\\frac{\\pi f \\mu_c}{\\sigma_c}}',
          note: 'Saçaklanma ihmal edildiğinde geniş şerit hatlar için de kullanılır.',
          examples: ['8-1']
        },
        {
          eqNo: '8-23..8-27',
          name: 'İki-Telli İletim Hattı (a, D)',
          tex: 'C = \\frac{\\pi\\epsilon}{\\cosh^{-1}(D/2a)}, \\quad L = \\frac{\\mu}{\\pi}\\cosh^{-1}\\!\\left(\\frac{D}{2a}\\right), \\quad R = \\frac{1}{\\pi a}\\sqrt{\\frac{\\pi f \\mu_c}{\\sigma_c}}',
          note: '(D/2a)² ≫ 1 ise acosh(D/2a) ≈ ln(D/a).',
          examples: []
        },
        {
          eqNo: '8-28..8-32',
          name: 'Eş Eksenli (Koaksiyel) Kablo (a, b)',
          tex: 'C = \\frac{2\\pi\\epsilon}{\\ln(b/a)}, \\quad L = \\frac{\\mu}{2\\pi}\\ln\\frac{b}{a}, \\quad G = \\frac{2\\pi\\sigma}{\\ln(b/a)}, \\quad R = \\frac{R_s}{2\\pi}\\left(\\frac{1}{a}+\\frac{1}{b}\\right)',
          note: 'R_s = √(π f μ_c / σ_c) iletken yüzey direncidir.',
          examples: []
        }
      ]
    },
    {
      group: '8-4 Sonsuz Hatlar, Kayıpsız/Bozulmasız Hatlar ve Güç Kaybı',
      items: [
        {
          eqNo: '8-35 & 8-38',
          name: 'Öz Empedans (Characteristic Impedance)',
          tex: 'Z_0 = \\frac{V_0^+}{I_0^+} = -\\frac{V_0^-}{I_0^-} = \\sqrt{\\frac{R + j\\omega L}{G + j\\omega C}} = R_0 + jX_0 \\; (\\Omega)',
          note: 'Hattın uzunluğuna bağlı değildir; geri dalgada akım oranındaki eksi işaretine dikkat!',
          examples: ['8-1', '8-2']
        },
        {
          eqNo: '8-39..8-45',
          name: 'Kayıpsız Hat (R = 0, G = 0)',
          tex: '\\alpha = 0, \\quad \\beta = \\omega\\sqrt{LC}, \\quad u_p = \\frac{\\omega}{\\beta} = \\frac{1}{\\sqrt{LC}} = \\frac{1}{\\sqrt{\\mu\\epsilon}}, \\quad Z_0 = R_0 = \\sqrt{\\frac{L}{C}}',
          note: 'Faz hızı ve öz direnç frekanstan bağımsız sabittir.',
          examples: ['8-1', '8-3']
        },
        {
          eqNo: '8-46..8-53',
          name: 'Bozulmasız (Heaviside) Hat',
          tex: '\\frac{R}{L} = \\frac{G}{C} \\implies \\alpha = R\\sqrt{\\frac{C}{L}}, \\quad \\beta = \\omega\\sqrt{LC}, \\quad u_p = \\frac{1}{\\sqrt{LC}}, \\quad Z_0 = \\sqrt{\\frac{L}{C}}',
          note: 'Sıfır olmayan sabit α dışında tüm dalga özellikleri kayıpsız hatla aynıdır.',
          examples: ['8-2']
        },
        {
          eqNo: '8-56..8-60',
          name: 'Güç Bağıntısından Zayıflama Sabiti',
          tex: '\\alpha = \\frac{P_L(z)}{2P(z)} = \\frac{1}{2R_0}(R + G|Z_0|^2) \\xrightarrow{\\text{düşük kayıp}} \\frac{1}{2}\\left(R\\sqrt{\\frac{C}{L}} + G\\sqrt{\\frac{L}{C}}\\right)',
          note: 'Enerji korunumu: −∂P/∂z = P_L(z) = 2α P(z).',
          examples: ['8-2']
        }
      ]
    },
    {
      group: '8-5 Sonlu Hatlar, Giriş Empedansı, Γ ve SWR',
      items: [
        {
          eqNo: '8-78 & 8-79',
          name: 'Sonlu Hattın Giriş Empedansı (Genel ve Kayıpsız)',
          tex: 'Z_i = Z_0\\frac{Z_L + Z_0\\tanh\\gamma\\ell}{Z_0 + Z_L\\tanh\\gamma\\ell} \\xrightarrow{\\text{kayıpsız}} R_0\\frac{Z_L + jR_0\\tan\\beta\\ell}{R_0 + jZ_L\\tan\\beta\\ell}',
          note: 'Z_L = Z_0 uyumlu durumda her ℓ için Z_i = Z_0 olur.',
          examples: ['8-3', '8-4']
        },
        {
          eqNo: '8-80..8-86',
          name: 'Açık/Kısa Devre Reaktansları ve Z₀, γ Ölçümü',
          tex: 'Z_{io} = -jR_0\\cot\\beta\\ell, \\quad Z_{is} = jR_0\\tan\\beta\\ell, \\quad Z_0 = \\sqrt{Z_{io}Z_{is}}, \\quad \\gamma = \\frac{1}{\\ell}\\tanh^{-1}\\!\\sqrt{\\frac{Z_{is}}{Z_{io}}}',
          note: 'ℓ = λ/4 kısa devre hat girişte açık devre (Z_is → ∞) olur.',
          examples: ['8-4', '8-7']
        },
        {
          eqNo: '8-88..8-91',
          name: 'Yansıma Katsayısı Γ ve Duran-Dalga Oranı S',
          tex: '\\Gamma = \\frac{Z_L - Z_0}{Z_L + Z_0} = |\\Gamma|e^{j\\theta_\\Gamma}, \\qquad S = \\frac{|V_{\\max}|}{|V_{\\min}|} = \\frac{1 + |\\Gamma|}{1 - |\\Gamma|}, \\qquad |\\Gamma| = \\frac{S - 1}{S + 1}',
          note: 'İlk minimum: θ_Γ − 2β z\'_m = −π; ardışık minimumlar arası λ/2.',
          examples: ['8-5', '8-6', '8-8']
        },
        {
          eqNo: '8-96',
          name: 'Uyumlu Kaynaklı (Z_g = R_0) Sonlu Hatta V(z)',
          tex: 'V(z) = \\frac{V_g}{2}e^{-j\\beta z}\\left[1 + \\Gamma e^{-j2\\beta(\\ell - z)}\\right], \\qquad P_{av} = \\frac{1}{2}\\left|\\frac{V_L}{Z_L}\\right|^2 R_L',
          note: 'Γ_g = 0 olduğundan yalnızca tek bir gelen ve tek bir yansıyan dalga vardır.',
          examples: ['8-6']
        }
      ]
    },
    {
      group: '8-6 & 8-7 Smith Grafiği, Admitanslar ve Tek-Saplama Uyumlama',
      items: [
        {
          eqNo: '8-98..8-105',
          name: 'Normlanmış Empedans ve Smith Çember Denklemleri',
          tex: 'z_L = \\frac{Z_L}{R_0} = r + jx, \\quad \\Gamma = \\frac{z_L - 1}{z_L + 1}, \\quad \\left(\\Gamma_r - \\frac{r}{1+r}\\right)^2 + \\Gamma_i^2 = \\left(\\frac{1}{1+r}\\right)^2',
          note: 'Sabit-x çember merkezi (1, 1/x) ve yarıçapı 1/|x|.',
          examples: ['8-7', '8-8']
        },
        {
          eqNo: '8-108..8-113',
          name: 'Çeyrek-Dalga Dönüştürücü ve Normlanmış Admitans',
          tex: 'Z_i(\\lambda/4) = \\frac{R_0^2}{Z_L}, \\qquad y_L = \\frac{1}{z_L} = R_0 Y_L = g + jb, \\qquad \\phi = \\theta_\\Gamma - 2\\beta z\'',
          note: 'Smith grafiğinde z ve y noktaları |Γ|-çemberi üzerinde çap karşısıdır.',
          examples: ['8-8', '8-9', '8-10']
        },
        {
          eqNo: '8-114..8-117',
          name: 'Paralel Kısa-Devre Tek-Saplama Uyumlama Koşulu',
          tex: 'y_i = y_B + y_s = 1 \\implies y_B = 1 + jb_B \\; (g=1 \\text{ çemberi}), \\quad y_s = -jb_B',
          note: 'd: y_L\'den g=1 çemberine saat yönü uzaklık; ℓ: P_sc (0.250λ)\'dan −jb_B\'ye saat yönü uzaklık.',
          examples: ['8-11']
        }
      ]
    }
  ];

  global.EM8Lessons = lessons;
  global.EM8DualityPairs = dualityPairs;
  global.EM8Flashcards = flashcards;
  global.EM8FormulaSheet = formulaSheet;
})(typeof window !== 'undefined' ? window : globalThis);
