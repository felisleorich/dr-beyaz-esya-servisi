"""Publish privacy information and shared links without changing service URLs/content."""
from pathlib import Path
import json, re

ROOT = Path(__file__).resolve().parents[1]
VERSION = '20261202a'
BASE = 'https://drbeyazesyaservisi.com/'
CONTACT = '''<div class="dr-policy-card"><p><strong>Veri sorumlusu:</strong> Emirhan Tutar — Dr. Beyaz Eşya Servisi</p><p><strong>Adres:</strong> Orhangazi, Vatan Cd. No:15, 34905 Pendik / İstanbul<br><strong>E-posta:</strong> <a href="mailto:emirhantutar1923@gmail.com">emirhantutar1923@gmail.com</a><br><strong>Telefon:</strong> <a href="tel:+905428912225">0542 891 22 25</a></p></div>'''
NAV = '''<nav class="dr-policy-nav" aria-label="Gizlilik belgeleri"><a href="gizlilik-politikasi.html">Gizlilik Politikası</a><a href="kvkk-aydinlatma-metni.html">KVKK Aydınlatma Metni</a><a href="cerez-politikasi.html">Çerez Politikası</a></nav>'''
PAGES = {
 'gizlilik-politikasi.html': ('Gizlilik Politikası', 'Dr. Beyaz Eşya Servisi web sitesi, servis talepleri, iletişim kanalları ve isteğe bağlı ölçüm hakkında gizlilik bilgileri.', '''
<p>Bu politika, drbeyazesyaservisi.com üzerindeki bilgilerin nasıl kullanıldığını açıklar. Servis taleplerine ilişkin ayrıntılı bilgilendirme <a href="kvkk-aydinlatma-metni.html">KVKK Aydınlatma Metni</a>nde; tarayıcınıza kaydedilen tercihler ve ölçüm bilgileri <a href="cerez-politikasi.html">Çerez Politikası</a>ndadır.</p>
<h2>İletişim ve servis talebiniz</h2>
<p>Telefonla, WhatsApp üzerinden veya e-postayla bizimle iletişime geçtiğinizde paylaştığınız iletişim, adres, cihaz ve arıza bilgileri; talebinizi değerlendirmek, randevu planlamak ve servis işlemini yürütmek için kullanılır. Yalnızca talebiniz için gerekli bilgileri paylaşın; kart şifresi, kimlik fotoğrafı veya sağlık bilgisi göndermeyin.</p>
<h2>Randevu formu nasıl çalışır?</h2>
<p>“Talebimi hazırla” düğmesi, yazdığınız cihaz, mahalle, arıza ve zaman tercihlerini tarayıcınızda bir mesaj taslağına dönüştürür. Formun kendisi bu alanları sitemizin sunucusuna göndermez ve kalıcı olarak tarayıcıya kaydetmez.</p>
<p>“WhatsApp’ta aç ve gönder” bağlantısına bastığınızda taslak, bağlantı üzerinden WhatsApp’a aktarılır. İşletmemize mesaj göndermek için WhatsApp içinde gönderme işlemini tamamlamanız gerekir. WhatsApp kullanmak istemezseniz bizi telefonla arayabilirsiniz.</p>
<h2>Ziyaret ve iletişim ölçümü</h2>
<p>İzin vermediğiniz sürece sitemiz Google Analytics ölçüm kodunu yüklemez. İzin verirseniz ziyaret edilen sayfa, tarayıcı/cihaz bilgileri ve telefon veya WhatsApp düğmesine tıklama gibi etkileşimler ölçülebilir. Formdaki arıza açıklaması, marka/model alanı ve mesaj taslağı ölçüm olaylarına eklenmez.</p>
<p>Bir düğmeye tıklanması, görüşme yapıldığı veya onarım satın alındığı anlamına gelmez. Kişiselleştirilmiş reklam ve Google sinyalleri bu site kodunda kapalıdır. Tercihinizi her sayfanın altındaki “Çerez tercihleri” bağlantısından değiştirebilirsiniz.</p>
<h2>Barındırma ve dış hizmetler</h2>
<p>Site GitHub Pages üzerinde barındırılır. Bir sayfa açıldığında barındırma sağlayıcısı, sayfanın iletilmesi ve güvenlik için IP adresi gibi teknik istek bilgilerini işleyebilir. WhatsApp, Google Haritalar ve e-posta bağlantıları kendi sağlayıcılarının hizmetlerini açar. Bu sağlayıcılar yurt dışındaki altyapıları kullanabilir ve kendi gizlilik koşulları kapsamında veri işleyebilir.</p>
<p>İlgili sağlayıcıların açıklamaları: <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" rel="noopener" target="_blank">GitHub</a>, <a href="https://policies.google.com/privacy?hl=tr" rel="noopener" target="_blank">Google</a> ve <a href="https://www.whatsapp.com/legal/privacy-policy" rel="noopener" target="_blank">WhatsApp</a>.</p>
<h2>Saklama, güvenlik ve talepler</h2>
<p>Site bağlantısı HTTPS ile şifrelenir. Servis kayıtlarının saklanması; talebin yürütülmesi, garanti takibi, hukuki yükümlülükler ve hakların korunması için gerekli sürelerle sınırlıdır. İnternet üzerindeki hiçbir sistem için mutlak güvenlik sözü verilemez. Kişisel verilerinizle ilgili bilgi veya düzeltme talebiniz için aşağıdaki iletişim bilgilerini kullanabilirsiniz.</p>
'''),
 'kvkk-aydinlatma-metni.html': ('KVKK Aydınlatma Metni', 'Emirhan Tutar — Dr. Beyaz Eşya Servisi tarafından servis ve iletişim talepleri kapsamında işlenen kişisel verilere ilişkin aydınlatma metni.', '''
<p>Bu metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu’nun 10. maddesi kapsamında, Dr. Beyaz Eşya Servisi’ne ulaşan ziyaretçi ve müşterilerin servis ve iletişim talepleri hakkında bilgilendirme amacıyla hazırlanmıştır. Veri sorumlusu <strong>Emirhan Tutar</strong>dır. Bu metin, açık rıza talebi veya hizmet almak için pazarlama izni verme zorunluluğu değildir.</p>
<h2>Hangi bilgiler, hangi amaçla işlenir?</h2>
<ul><li><strong>Ad, soyad ve iletişim bilgileri:</strong> Talebinize yanıt vermek, size ulaşmak ve randevuyu teyit etmek.</li><li><strong>Servis adresi, mahalle ve zaman tercihi:</strong> Yerinde servis ziyaretini planlamak ve hizmeti ilgili adrese ulaştırmak.</li><li><strong>Cihaz, marka/model, arıza açıklaması ve paylaşmayı seçtiğiniz fotoğraflar:</strong> Talebi değerlendirmek, teknik inceleme ve onarım sürecini yürütmek.</li><li><strong>Yapılan işlem, değişen parça ve servis tarihi:</strong> İşlem geçmişi, değişen parçada 1 yıl garanti ve onarım sonrası başvuruları takip etmek.</li><li><strong>Ödeme ve fatura bilgileri:</strong> Tahsilat ve muhasebe işlemleri ile belge düzenleme yükümlülüklerini yerine getirmek. Web sitesinde kartla ödeme formu bulunmaz.</li><li><strong>İletişim yazışmaları ve başvuru kayıtları:</strong> Soruların, şikâyetlerin ve kişisel veri başvurularının değerlendirilmesi; gerektiğinde bir hakkın korunması.</li></ul>
<h2>Toplama yöntemleri ve hukuki sebepler</h2>
<p>Bilgiler; sizin telefon, WhatsApp veya e-posta üzerinden paylaşmanız, servis sırasında iletmeniz ve hizmete ilişkin kayıtların oluşturulması yoluyla elektronik veya fiziki ortamda toplanır. Sitedeki form mesajı yalnızca tarayıcıda hazırlar; WhatsApp bağlantısını açarsanız taslak WhatsApp’a aktarılır.</p>
<ul><li>Talebin değerlendirilmesi, randevu, onarım ve garanti takibi için sözleşmenin kurulması veya ifasıyla doğrudan ilgili olması kaydıyla gerekli veri işleme: <strong>Kanun m.5/2-c</strong>.</li><li>Fatura, muhasebe ve yasal başvurulara ilişkin yükümlülükler için gerekli veri işleme: <strong>m.5/2-a ve m.5/2-ç</strong>.</li><li>Uyuşmazlık ve talep kayıtlarında bir hakkın tesisi, kullanılması veya korunması için gerekli veri işleme: <strong>m.5/2-e</strong>.</li><li>İsteğe bağlı web ölçümü: verdiğiniz açık rızaya bağlı olarak <strong>m.5/1</strong>; ayrıntılar <a href="cerez-politikasi.html">Çerez Politikası</a>nda açıklanır.</li></ul>
<h2>Kimlerle ve neden paylaşılabilir?</h2>
<p>Talebin yerine getirilmesi için gerekli bilgiler servis işlemini yürüten yetkili kişilerle; ödeme ve belge işlemleri için gerekli bilgiler banka/ödeme ve muhasebe hizmeti sağlayıcılarıyla; kanuni talep veya yükümlülük halinde yetkili kamu kurumları ve adli mercilerle, amaçla sınırlı olarak paylaşılabilir.</p>
<p>Site barındırması için GitHub, isteğe bağlı ölçüm için Google, WhatsApp ile iletişim için WhatsApp/Meta ve e-posta için ilgili e-posta sağlayıcısı teknik verileri veya ilettiğiniz içeriği işleyebilir. Bu hizmetler yurt dışı altyapı kullanabilir. Yurt dışına veri aktarımı Kanun’un 9. maddesindeki şartlara tabidir; bu aydınlatma metni tek başına bir aktarım izni oluşturmaz. WhatsApp yerine telefonla ulaşabilirsiniz.</p>
<h2>Saklama süreleri</h2>
<p>Talep ve servis kayıtları, hizmetin yürütülmesi, garanti takibi ve ilgili hukuki yükümlülüklerin gerektirdiği süreler boyunca tutulur. Fatura ve muhasebe kayıtlarında ilgili mevzuatın saklama süreleri uygulanır. İşleme amacı ve hukuki saklama gerekçesi sona eren kayıtlar silinir, yok edilir veya anonim hale getirilir. Web tercihleri için süreler Çerez Politikası’nda ayrı açıklanır.</p>
<h2>Haklarınız ve başvuru</h2>
<p>Kanun’un 11. maddesi kapsamında; kişisel verilerinizin işlenip işlenmediğini öğrenme, işlenmişse bilgi isteme, işleme amacını ve amaca uygun kullanımı öğrenme, yurt içinde/yurt dışında aktarılan üçüncü kişileri bilme, eksik veya yanlış verilerin düzeltilmesini isteme, şartları oluştuğunda silme veya yok etme isteme, bu işlemlerin aktarım yapılan üçüncü kişilere bildirilmesini isteme, münhasıran otomatik analiz nedeniyle aleyhinize oluşan sonuca itiraz etme ve hukuka aykırı işleme nedeniyle zararın giderilmesini talep etme haklarınız bulunur.</p>
<p>Başvurunuzu aşağıdaki adrese yazılı olarak veya Veri Sorumlusuna Başvuru Usul ve Esasları Hakkında Tebliğ’deki diğer yöntemlerle iletebilirsiniz. Daha önce bize bildirdiğiniz ve kayıtlarımızda bulunan e-posta adresinizden <a href="mailto:emirhantutar1923@gmail.com">emirhantutar1923@gmail.com</a> adresine de yazabilirsiniz. Talebinizin konusunu ve size yanıt verebileceğimiz iletişim bilginizi belirtin. Kimliğinizi doğrulamak için gerektiğinde ek bilgi istenebilir; e-posta ile gereksiz kimlik belgesi göndermeyin. Başvurular, niteliğine göre en kısa sürede ve en geç 30 gün içinde sonuçlandırılır.</p>
'''),
 'cerez-politikasi.html': ('Çerez Politikası', 'Dr. Beyaz Eşya Servisi çerez ve tarayıcı depolama tercihleri: gerekli işlevler, izinle çalışan Google Analytics ve tercihinizi değiştirme.', '''
<p>Çerezler, tarayıcınızda tutulan küçük kayıtlardır. Sitemiz ayrıca tema ve gizlilik seçiminizi hatırlamak için tarayıcının yerel depolamasını kullanır. İsteğe bağlı ölçüm varsayılan olarak kapalıdır; siteyi kullanmaya devam etmek veya bildirimi kapatmak onay sayılmaz.</p>
<div class="dr-policy-card"><h2>Tercihinizi yönetin</h2><p data-privacy-status>İsteğe bağlı ölçüm, tercihiniz doğrultusunda çalışır.</p><button class="ds-button ds-secondary" type="button" data-privacy-open>Çerez tercihlerini değiştir</button><noscript><p>JavaScript kapalıyken Google Analytics yüklenmez. Tercih paneli için JavaScript gerekir.</p></noscript></div>
<h2>Hangi kayıtlar kullanılır?</h2>
<div class="dr-policy-table"><table><caption>Tarayıcı kayıtları ve saklama süreleri</caption><thead><tr><th scope="col">Kayıt</th><th scope="col">Amaç / sağlayıcı</th><th scope="col">Süre / seçim</th></tr></thead><tbody>
<tr><td>dr-privacy-choice</td><td>Gizlilik tercihinizi ve seçim zamanını hatırlamak. Sitemizin yerel depolama kaydı.</td><td>180 gün geçerli; bu süre sonunda yeniden seçim istenir. Gerekli işlev.</td></tr>
<tr><td>dr-theme</td><td>Seçtiğiniz açık/koyu temayı hatırlamak. Sitemizin yerel depolama kaydı.</td><td>Tarayıcı verilerini temizleyene veya tercihi değiştirene kadar. Tema seçtiğinizde kaydedilir.</td></tr>
<tr><td>dr-analytics-exclude</td><td>İşletmenin test cihazlarında ölçümü engellemek. Normal ziyaret için oluşturulmaz.</td><td>Test ayarı kaldırılana veya tarayıcı verileri silinene kadar.</td></tr>
<tr><td>_ga, _ga_*</td><td>İzin verilirse ziyaret/oturumları ve iletişim düğmesi etkileşimlerini ölçmek. Google Analytics.</td><td>Site kodunda 180 gün olarak ayarlanmıştır; tarayıcı daha erken silebilir. Yalnızca ölçüm izniyle.</td></tr>
</tbody></table></div>
<h2>Ölçüme izin verirseniz</h2>
<p>Google Analytics (G-LT4G21Y9VE), ziyaret edilen sayfaları, cihaz/tarayıcı bilgilerini ve telefon/WhatsApp düğmesi etkileşimlerini ölçmek için yüklenir. Bu ölçüm; hangi içeriklerin kullanıldığını ve servis iletişimine yönlendirdiğini anlamak içindir. Formdaki mesaj içeriği bu olaylara eklenmez. Google bu verileri yurt dışındaki altyapısında işleyebilir. <a href="https://policies.google.com/privacy?hl=tr" target="_blank" rel="noopener">Google’ın gizlilik açıklamasını okuyabilirsiniz</a>.</p>
<p>Sitedeki ölçüm izni, pazarlama mesajı alma izni değildir. Site kodunda reklam kişiselleştirmesi ve Google sinyalleri kapalı tutulur. Hizmet almak için ölçümü kabul etmek zorunda değilsiniz.</p>
<h2>Ret, geri alma ve tarayıcı ayarları</h2>
<p>“Yalnızca gerekli” seçeneğinde Google Analytics yüklenmez. Önceden izin verdiyseniz bu seçeneğe geçmek, sonraki ölçümü durdurur ve sitemizin erişebildiği ölçüm çerezlerini siler. Önceden yüklenmiş ölçüm kodunu durdurmak için sayfa yenilenebilir; form taslağınız varsa önce kopyalayın. İznin geri alınması daha önce yapılmış işlemleri kendiliğinden geri almaz.</p>
<p>Her sayfanın altındaki “Çerez tercihleri” üzerinden seçiminizi değiştirebilir, tarayıcınızın site verileri bölümünden kayıtları silebilirsiniz. Tarayıcı depolaması kapalıysa tercih yalnızca açık sayfada geçerli olur ve sonraki ziyarette yeniden sorulur.</p>
<h2>Dış bağlantılar ve haklarınız</h2>
<p>WhatsApp, Google Haritalar ve e-posta bağlantıları dış hizmetlere gider. Bu hizmetlerin kendi çerez ve gizlilik koşulları geçerlidir; sitemizdeki seçim dış sitelerin ayarlarını değiştirmez. Veri sorumlusu, başvuru yolları ve Kanun’un 11. maddesindeki haklarınız için <a href="kvkk-aydinlatma-metni.html">KVKK Aydınlatma Metni</a>ni inceleyin.</p>
''')
}

def main():
    template = (ROOT/'iletisim.html').read_text('utf8')
    # Reuse the real shared header/footer while discarding contact-page structured data.
    template = re.sub(r'<script[^>]*type="application/ld\+json"[^>]*>.*?</script>', '', template, flags=re.S)
    for path, (title, description, body) in PAGES.items():
        source = template
        source = re.sub(r'<title>.*?</title>', '<title>'+title+' | Dr. Beyaz Eşya Servisi</title>', source)
        source = re.sub(r'<meta name="description"[^>]*>', '<meta name="description" content="'+description+'">', source)
        source = re.sub(r'<link rel="canonical"[^>]*>', '<link rel="canonical" href="'+BASE+path+'">', source)
        source = re.sub(r'<meta property="og:(title|description|url)"[^>]*>', '', source)
        article = '<main id="icerik"><article class="ds-wrap dr-policy"><p class="ds-kicker">GİZLİLİK & KİŞİSEL VERİLER</p><h1>'+title+'</h1><p class="dr-policy-meta">Son güncelleme: <time datetime="2026-12-02">2 Aralık 2026</time></p>'+NAV+body+'<h2>Veri sorumlusu ve iletişim</h2>'+CONTACT+'</article></main>'
        source = re.sub(r'<main\b.*?</main>', lambda _: article, source, count=1, flags=re.S)
        schema = {'@context':'https://schema.org','@type':'WebPage','name':title,'description':description,'url':BASE+path,'inLanguage':'tr','dateModified':'2026-12-02'}
        source = source.replace('</head>', '<script type="application/ld+json">'+json.dumps(schema,ensure_ascii=False)+'</script></head>')
        (ROOT/path).write_text(source, encoding='utf8')
    pages = [*ROOT.glob('*.html'), *(ROOT/'en').glob('*.html'), *(ROOT/'blog').glob('*.html')]
    count = 0
    for path in pages:
        if path.name == 'site-editor.html': continue
        source = path.read_text('utf8')
        if path.name == '404.html' and '<footer' not in source:
            source = source.replace('</main>', '</main><footer></footer>')
        if '<footer' not in source: continue
        source = re.sub(r'<nav class="(?:wrap )?dr-legal-links".*?</nav>', '', source, flags=re.S)
        english = '<html lang="en"' in source
        labels = ['Privacy policy (TR)','KVKK notice (TR)','Cookie policy (TR)','Cookie preferences'] if english else ['Gizlilik Politikası','KVKK Aydınlatma Metni','Çerez Politikası','Çerez tercihleri']
        links = '<nav class="wrap dr-legal-links" aria-label="'+('Privacy' if english else 'Gizlilik ve kişisel veriler')+'">'
        for name, label in zip(PAGES,labels): links += '<a href="/'+name+'"'+(' lang="tr"' if english else '')+'>'+label+'</a>'
        links += '<button type="button" data-privacy-open>'+labels[3]+'</button></nav>'
        source = source.replace('</footer>',links+'</footer>')
        prefix = '../' if path.parent != ROOT else ''
        source = re.sub(r'<link[^>]*href="(?:../)?assets/privacy.css[^>]*>|<script[^>]*src="(?:../)?assets/privacy.js[^>]*></script>', '', source)
        assets = '<link rel="stylesheet" href="'+prefix+'assets/privacy.css?v='+VERSION+'"><script src="'+prefix+'assets/privacy.js?v='+VERSION+'" defer></script>'
        runtime = assets+'<script src="'+prefix+'assets/site-ui.js?v='+VERSION+'" defer></script>'
        if 'assets/site-ui.js' in source:
            source = re.sub(r'<script[^>]*src="(?:../)?assets/site-ui.js[^>]*></script>', lambda _: runtime, source, count=1)
        else: source = source.replace('</head>', runtime+'</head>')
        if path.name == 'iletisim.html':
            source = re.sub(r'<p class="(?:ds-small|dr-form-privacy)"(?: id="appointment-privacy")?>Bu form.*?</p>', '<p class="dr-form-privacy" id="appointment-privacy">Bu form mesaj taslağını yalnızca tarayıcınızda hazırlar. WhatsApp bağlantısını açtığınızda taslak WhatsApp’a aktarılır; bize mesaj göndermek için uygulamada gönderme işlemini tamamlamanız gerekir. Randevu, gün ve saati onayladığımızda kesinleşir. Bilgilerin kullanımı için <a href="/kvkk-aydinlatma-metni.html">KVKK Aydınlatma Metni</a>ni ve <a href="/gizlilik-politikasi.html">Gizlilik Politikası</a>nı okuyabilirsiniz.</p>', source, count=1, flags=re.S)
            source = re.sub(r'id="appointment-form" class="rv-form"(?: aria-describedby="appointment-privacy")*', 'id="appointment-form" class="rv-form" aria-describedby="appointment-privacy"', source)
            if 'id="business-identity"' not in source:
                source = source.replace('<h3>İşletme adresimiz</h3>', '<h3>İşletme adresimiz</h3><p id="business-identity"><strong>Emirhan Tutar — Dr. Beyaz Eşya Servisi</strong><br><a href="mailto:emirhantutar1923@gmail.com">emirhantutar1923@gmail.com</a></p>')
        path.write_text(source, encoding='utf8'); count += 1
    sitemap = ROOT/'sitemap.xml'
    source = sitemap.read_text('utf8')
    for path in PAGES:
        if BASE+path not in source: source = source.replace('</urlset>', '<url><loc>'+BASE+path+'</loc><lastmod>2026-12-02</lastmod></url>\n</urlset>')
    sitemap.write_text(source, encoding='utf8')
    print(f'Privacy pages generated; links and consent assets added to {count} public pages.')

if __name__ == '__main__': main()
