+++
title = "vishvasa-videos Archive Index"
+++

Archive index of public `@vishvasv` YouTube videos stored in [`vishvasa-videos`](https://archive.org/details/vishvasa-videos), generated dynamically from [`yt-map.tsv`](../yt-map.tsv).

<style>
#yt-archive-app {
  margin: 1rem 0 2rem;
  font-size: 0.95rem;
}
#yt-archive-app .cl-form-card {
  border: 1px solid rgba(128, 128, 128, 0.35);
  border-radius: 6px;
  padding: 0.9rem 1rem;
  background: rgba(128, 128, 128, 0.04);
  margin-bottom: 0.85rem;
}
#yt-archive-app .cl-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 0.75rem 1rem;
}
#yt-archive-app .cl-field {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}
#yt-archive-app .cl-field label {
  font-weight: 600;
  font-size: 0.85rem;
  margin: 0;
}
#yt-archive-app .cl-field input[type="text"],
#yt-archive-app .cl-field select {
  width: 100%;
  padding: 0.38rem 0.5rem;
  border: 1px solid rgba(128, 128, 128, 0.45);
  border-radius: 4px;
  background: var(--bs-body-bg, #fff);
  color: inherit;
  font-size: 0.9rem;
  box-sizing: border-box;
}
#yt-archive-app .cl-combo {
  position: relative;
}
#yt-archive-app .cl-combo-wrap {
  position: relative;
  display: flex;
  align-items: center;
}
#yt-archive-app .cl-combo-input {
  padding-right: 1.7rem !important;
}
#yt-archive-app .cl-combo-clear {
  position: absolute;
  right: 0.3rem;
  border: none;
  background: transparent;
  color: inherit;
  opacity: 0.65;
  cursor: pointer;
  font-size: 1rem;
  line-height: 1;
  padding: 0.1rem 0.3rem;
}
#yt-archive-app .cl-combo-clear:hover {
  opacity: 1;
}
#yt-archive-app .cl-combo-list {
  position: absolute;
  z-index: 50;
  left: 0;
  right: 0;
  top: 100%;
  max-height: 260px;
  overflow-y: auto;
  border: 1px solid rgba(128, 128, 128, 0.45);
  border-radius: 4px;
  background: var(--bs-body-bg, #fff);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  margin-top: 2px;
  display: none;
}
#yt-archive-app .cl-combo-list.open {
  display: block;
}
#yt-archive-app .cl-combo-opt {
  padding: 0.35rem 0.55rem;
  cursor: pointer;
  font-size: 0.86rem;
}
#yt-archive-app .cl-combo-opt:hover,
#yt-archive-app .cl-combo-opt.active {
  background: rgba(13, 110, 253, 0.14);
}
#yt-archive-app .cl-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.75rem;
  align-items: center;
}
#yt-archive-app .cl-btn-primary {
  border: 1px solid #0d6efd;
  background: #0d6efd;
  color: #fff;
  border-radius: 4px;
  padding: 0.3rem 0.75rem;
  font-size: 0.86rem;
  cursor: pointer;
}
#yt-archive-app .cl-btn-secondary {
  border: 1px solid rgba(128, 128, 128, 0.45);
  background: rgba(128, 128, 128, 0.08);
  color: inherit;
  border-radius: 4px;
  padding: 0.3rem 0.7rem;
  font-size: 0.86rem;
  cursor: pointer;
}
#yt-archive-app .cl-btn-secondary:hover {
  background: rgba(128, 128, 128, 0.18);
}
#yt-archive-app .cl-status {
  margin: 0.5rem 0;
  font-size: 0.88rem;
}
#yt-archive-app .cl-status.cl-error {
  color: #b00020;
  border: 1px solid rgba(176, 0, 32, 0.35);
  background: rgba(176, 0, 32, 0.07);
  padding: 0.45rem 0.65rem;
  border-radius: 4px;
}
#yt-archive-app .cl-summary-bar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  padding: 0.45rem 0.7rem;
  border: 1px solid rgba(128, 128, 128, 0.28);
  border-radius: 5px;
  background: rgba(128, 128, 128, 0.05);
  margin-bottom: 0.85rem;
  font-size: 0.88rem;
}
#yt-archive-app .cl-badge {
  display: inline-block;
  padding: 0.08rem 0.42rem;
  border-radius: 999px;
  font-size: 0.78rem;
  border: 1px solid rgba(128, 128, 128, 0.4);
  background: rgba(128, 128, 128, 0.1);
  margin-left: 0.35rem;
}
#yt-archive-app .cl-nowrap {
  white-space: nowrap;
  font-family: monospace;
  font-size: 0.85rem;
}
#yt-archive-app .cl-sub-note {
  font-size: 0.84rem;
  opacity: 0.85;
  margin: 0.25rem 0 0.5rem;
}
#yt-archive-app .yt-toc {
  margin-bottom: 0.9rem;
  border: 1px solid rgba(128, 128, 128, 0.28);
  border-radius: 5px;
  padding: 0.45rem 0.75rem;
}
#yt-archive-app .yt-toc summary {
  cursor: pointer;
  font-weight: 600;
}
#yt-archive-app .yt-toc-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 0.25rem 0.9rem;
  margin-top: 0.55rem;
  font-size: 0.86rem;
}
#yt-archive-app .yt-pl-section {
  border: 1px solid rgba(128, 128, 128, 0.28);
  border-radius: 6px;
  padding: 0.45rem 0.8rem;
  margin-bottom: 0.7rem;
}
#yt-archive-app .yt-pl-section > summary {
  cursor: pointer;
  font-weight: 600;
  font-size: 1rem;
}
#yt-archive-app .yt-video-list {
  margin: 0.45rem 0 0.25rem;
  padding-left: 1.25rem;
}
#yt-archive-app .yt-video-list li {
  margin: 0.22rem 0;
  line-height: 1.4;
}
#yt-archive-app .cl-empty {
  padding: 1rem;
  border: 1px dashed rgba(128, 128, 128, 0.4);
  border-radius: 5px;
  text-align: center;
  opacity: 0.85;
}
</style>

<div id="yt-archive-app">
  <div class="cl-form-card">
    <div class="cl-grid">
      <div class="cl-field">
        <label for="yt-q">Filter videos (title, date, ID, playlist, site path)</label>
        <input id="yt-q" type="text" placeholder="e.g. 2026-12 | shankara | rAmAnuja">
      </div>
      <div class="cl-field">
        <label for="yt-pl-combo">Playlist</label>
        <select id="yt-pl" style="display:none"><option value="">All playlists</option></select>
        <div class="cl-combo" id="yt-pl-wrap">
          <div class="cl-combo-wrap">
            <input id="yt-pl-combo" class="cl-combo-input" type="text" autocomplete="off" placeholder="All playlists (type to filter)">
            <button id="yt-pl-clear" class="cl-combo-clear" type="button" title="Clear playlist filter">×</button>
          </div>
          <div id="yt-pl-list" class="cl-combo-list" role="listbox"></div>
        </div>
      </div>
    </div>
    <div class="cl-actions">
      <button id="yt-show-btn" class="cl-btn-primary" type="button">Show</button>
      <button id="yt-reset-btn" class="cl-btn-secondary" type="button">Reset</button>
      <button id="yt-expand-all" class="cl-btn-secondary" type="button">Expand all</button>
      <button id="yt-collapse-all" class="cl-btn-secondary" type="button">Collapse all</button>
      <a class="cl-btn-secondary" href="../yt-map.tsv">Raw yt-map.tsv</a>
      <a class="cl-btn-secondary" href="https://archive.org/details/vishvasa-videos" target="_blank" rel="noopener">Archive.org item</a>
    </div>
  </div>
  <div id="yt-status" class="cl-status">Loading <code>../yt-map.tsv</code>…</div>
  <div id="yt-summary" class="cl-summary-bar" style="display:none"></div>
  <div id="yt-toc-wrap"></div>
  <div id="yt-sections"></div>
</div>

<script>
(function () {
  "use strict";
  if (typeof document === "undefined") return;
  const PLAYLIST_META = {"agnimukham-homaH":["PL63uIhJxWbggo9KjjOOMEw0zUKKPL3VjV","agnimukham अग्निमुखम् homaH होमः"],"nature":["PL63uIhJxWbggssNgg_ZbL-Ncwo315YXgW","nature प्रकृतिः"],"shrI-vaiShNava-rAmAnuja":["PL63uIhJxWbggUIovfALY75KgkKhzzvF5g","shrI-vaiShNava rAmAnuja श्रीवैष्णव-रामानुज-दर्शनम्"],"mAdhva-bodhanam":["PL63uIhJxWbgi9mhhziDbVu5ggd0fUeW1_","mAdhva-bodhanam माध्व-बोधनम्"],"gauDIya-bodhanam":["PL63uIhJxWbggI8RiNPLStkYsr9P4JTYZz","gauDIya-bodhanam गौडीय-बोधनम्"],"shAnkara-khaNDanam":["PL63uIhJxWbghxRCqviG1uEpZ5CZpASmys","shAnkara-khaNDanam शाङ्कर-खण्डनम्"],"sad-anuShThAna-darpaNa-bhanjana":["PL63uIhJxWbghX-O6Z2T1Xmu41Hs08yqfX","sad-anuShThAna-darpaNa-bhanjana"],"tenkalai-vaDakalai":["PL63uIhJxWbggGRt9SBJZiXLCRVrkHPQGC","tenkalai vaDakalai"],"jyotiSham":["PL63uIhJxWbgg5aEBee2HjSLJQEqArUboV","jyotiSham ज्योतिषम्"],"mAdhva-vAdaH":["PL63uIhJxWbggoS00lIRF5_KY_fW97hUzk","mAdhva-vAdaH"],"printing":["PL63uIhJxWbgg5aURWJaPrINAY3aAZFeCG","printing"],"chakkilam-venkatesh-s-errors":["PL63uIhJxWbgiP8kds9zRvepT_Wtx-soVA","चक्किल-वेङ्कटेश-दोषाः chakkilam venkatesh's errors"],"soma-yAgaH":["PL63uIhJxWbgjwL59oO4pVCbgjNzOHpP37","सोम-यागः soma-yAgaH"],"threat-quarrel":["PL63uIhJxWbghHIzx4_NaLZnqyQgW_U6uP","threat quarrel"],"crime":["PL63uIhJxWbggCVxRfDjQR-GCOut5efWMV","crime लोकापराधः"],"spinning":["PL63uIhJxWbgi_pdH8Sq8OP2H28_JFGvQ9","spinning"],"vana-vAsaH-post-collapse":["PL63uIhJxWbgghzSyzXNCDHqBW3Rix0FPY","vana-vAsaH post-collapse वन-वासः"],"Language-learning":["PL63uIhJxWbgjD7PM6TS0lgCgBEqOzV4vX","Language learning"],"dyugangA":["PL63uIhJxWbgi8Sb0lWwNgjGwEusxKkh5j","dyugangA द्युगङ्गा"],"collapse":["PL63uIhJxWbggTeh-iuqbj8DprdiuFm-I1","collapse पातः"],"jnAna-raxA":["PL63uIhJxWbghwglsrNXU16TW0rPPjOHu_","jnAna-raxA ज्ञान-रक्षा"],"south-latin-america-settlement":["PL63uIhJxWbgiKiTFRkP_ueEEdjQ0_zGhX","south latin america settlement"],"mitra-kathAH":["PL63uIhJxWbggZe2efYdUkJRw411Fg1Fgl","mitra-kathAH"],"pUrvAnga-karma":["PL63uIhJxWbgjosJLdEBls8cTeF7Sj-R3_","pUrvAnga-karma पूर्वाङ्ग-कर्म"],"vaiShNava-dIxA-samAshrayaNam":["PL63uIhJxWbghokzM-Z1mh2Wz8BaKgXhTx","वैष्णवदीक्षा vaiShNava-dIxA समाश्रयणम् samAshrayaNam"],"politics-rAjatantram":["PL63uIhJxWbgjufX2d3qOt_dSokgfMsMoo","राजतन्त्रम् politics rAjatantram"],"kn-kannada-prajNA-paramparAH":["PL63uIhJxWbggUSmQ5_1J67O8Xa4ahfFV2","प्रज्ञा-परम्पराः kn kannada prajNA-paramparAH"],"navyonmAdaH":["PL63uIhJxWbgjypoxdwxqfKZlOVh07WgZb","navyonmAdaH नव्योन्मादः"],"yaxa-gAnam":["PL63uIhJxWbgiLgeH0b7HCXwbzuiilQonI","यक्ष-गानम् yaxa-gAnam"],"shrAddham":["PL63uIhJxWbgiROPEJxG45rencn0M2KDZr","shrAddham श्राद्धम्"],"svAsthyam-Arogyam-health":["PL63uIhJxWbgiM2FMNzxwKUBYBrJU6Jyjd","स्वास्थ्यम् आरोग्यम् svAsthyam Arogyam health"],"karuNa-rasaH":["PL63uIhJxWbgiQqggZ6Q2FSAw9YrZxCEvC","karuNa-rasaH करुण-रसः"],"sustainable-life":["PL63uIhJxWbggI7AmDDqVQtRdrO6W5TKca","sustainable life"],"kRShiH":["PL63uIhJxWbgi6ch5afzkbpfYKh_6js5ol","kRShiH कृषिः"],"sahakAranagara-parisaraH":["PL63uIhJxWbgjDxobl-BoIIS87U7-AbpWP","sahakAranagara-parisaraH"],"charya-nRtyam":["PL63uIhJxWbgjnDfDHTMu1IX9WlMCwCriL","charya-nRtyam चर्य-नृत्यम्"],"bhAratIya-jIvanetihAsaH":["PL63uIhJxWbgh6GsvU8sRQkCY-GHpsGJRl","bhAratIya-jIvanetihAsaH भारतीय-जीवनेतिहासः"],"agnihotram-priv":["PL63uIhJxWbggkfXopZGS0FnXDOlRCyn0-","agnihotram-priv"],"sandhyAvandanam":["PL63uIhJxWbggETDDp2rp20ChoSIdMZjcM","sandhyAvandanam सन्ध्यावन्दनम्"],"military":["PL63uIhJxWbggSshoQYASOI2zwPI0vg7MX","military सैय्नम्"],"kAvya-shAstram":["PL63uIhJxWbgikOvrnQsiHxVBQHqJ67m_Q","kAvya-shAstram"],"siddhiH":["PL63uIhJxWbgg3sfrNKExCc3XFKt0X5C0J","siddhiH सिद्धिः"],"sthAneshvara-prakIrNAngla-bhAShaNAni":["PL63uIhJxWbggphSHHa9Ks-8UyEzGmZsv4","sthAneshvara-prakIrNAngla-bhAShaNAni स्थानेश्वर-प्रकीर्णाङ्ग्ल-भाषणानि"],"dyugangotrI-gRham":["PL63uIhJxWbggNioHXOC0iK_5WRq_vvH9g","द्युगङ्गोत्री-गृहम् dyugangotrI-gRham"],"sadbhAvaH":["PL63uIhJxWbggUqkEzr_LjpR1QKh-S1FKe","sadbhAvaH सद्भावः"],"bug-reports":["PL63uIhJxWbggPIxmJKzxnvK38k-UQ9Hzf","bug reports"],"samAjaH":["PL63uIhJxWbgjZ3wQC4uOTMXfQVfjfPWji","samAjaH समाजः"],"silambam":["PL63uIhJxWbghjsixWp6_NZopBenRRaLRC","सिलम्बम् silambam"],"prAkRta-Chandas":["PL63uIhJxWbgjVXNNqKkB-gvGT4-NOmSUN","प्राकृतच्छन्दः prAkRta-Chandas"],"kavitA-vAchanam":["PL63uIhJxWbgjPwiw2Sbd0a1ml1U5681nw","kavitA-vAchanam कविता-वाचनम्"],"mongol":["PL63uIhJxWbgg0OV_AGJ--T4nwTs8XCkX7","mongol"],"gaNitam":["PL63uIhJxWbghrk446-ySk-lQGPyD4Cyzd","gaNitam गणितम्"],"utsavaH-festivals":["PL63uIhJxWbgjyzE8_Nc7Sc5VJmtQFmpoG","utsavaH उत्सवः festivals"],"buildings-objects":["PL63uIhJxWbgh3NVTNbzESm4OdW6ExJ2PX","buildings objects भवनानि वस्तूनि"],"house-building":["PL63uIhJxWbgjh_bGhbN06cNDvs9wu0ANZ","house building गृहनिर्माणम्"],"making-things":["PL63uIhJxWbgjWsz-zYHbycBOWf_kN8LV0","वस्तुनिर्माणम् making things"],"jvAlanam-stoves":["PL63uIhJxWbgjj-ARIdJwSQkn4ZkTzaFYD","ज्वालनम् jvAlanam stoves"],"shixaNam":["PL63uIhJxWbghOwl_mStEOKgA1KPUl39rP","शिक्षणम् shixaNam"],"yoga-Asana-vyAyAma":["PL63uIhJxWbgj8vlVd_Asjb2JLAZ7HH4Uy","yoga-Asana-vyAyAma योग-आसन-व्यायामाः"],"chandi":["PL63uIhJxWbgjk2m95rrxhAZOsr4BQP7-z","chandi"],"sAmAni-anuvachanam-1-5x":["PL63uIhJxWbgjS8A1ga9Di0645l3eXik3h","sAmAni anuvachanam 1.5x"],"shAntiH":["PL63uIhJxWbgiIHar3YF8TEjD0R8g3Hkyp","shAntiH शान्तिः"],"utsAhaH":["PL63uIhJxWbghu_9bk0nnljs6dLHqaERCw","उत्साहः utsAhaH"],"mantra-japaH":["PL63uIhJxWbgiiZxXTPxjGplSyxJLiVZzP","mantra-japaH  मन्त्र-जपः"],"vIra-dRshyAni":["PL63uIhJxWbghfIvAJiUMaABxbE1xOBEYv","vIra-dRshyAni वीर-दृश्यानि"],"mind":["PL63uIhJxWbgi5meJ2JVWKI71M5m26yyaC","mind अन्तरङ्गम्"],"pUjAH":["PL63uIhJxWbghLuKBRzzjuyoXjNDsIpX5l","pUjAH पूजाः"],"mandirANi":["PL63uIhJxWbghF2GlXbAsJ3BRnG35YiGkN","mandirANi मन्दिराणि"],"vAdaH":["PL63uIhJxWbgjyW7nPBmEegS_58XUiMgi6","vAdaH वादः"],"subanta":["PL63uIhJxWbgiIw2b3HTUZxeGee6PraO-u","सुबन्त-रूपाणि subanta"],"subanta-anUchchAraNam":["PL63uIhJxWbghRAK0_ZKIHp6Zbe6ZSV-pQ","सुबन्त-रूपाणि - अनूच्चारणम् subanta-anUchchAraNam"],"mattUru":["PL63uIhJxWbgi-g0smMvBwIkwjbt4Jpjft","mattUru"],"kalpa-nirvachanam":["PL63uIhJxWbggMsmcX__iGOgWIJLy3jQSs","कल्प-निर्वचनम् kalpa-nirvachanam"],"sAmAni-abhyAsAya":["PL63uIhJxWbgjwmQWXhpUAUINh9YX5bzyw","sAmAni abhyAsAya"],"stotram":["PL63uIhJxWbgj2TTtsc1UuC6N7n99Veecy","stotram"],"kathA-smAraka":["PL63uIhJxWbgg27mcQQdgbJs0XfauQXTs6","kathA smAraka"],"tillAnA":["PL63uIhJxWbgg8zu4QWqdDIy2BcqxJ4dJh","tillAnA"],"utsAhaH-spotify":["PL63uIhJxWbgiVcUbxqMj2rQ5FhRa2coKX","utsAhaH-spotify"],"prathama-chaulam":["PL63uIhJxWbgj6pDHXKENPb5JpQ2CqLxzq","प्रथम-चौलम् prathama-chaulam"],"recorder-shixaNam":["PL63uIhJxWbggqhPealMKOHWJ0-kUXhbY1","recorder-shixaNam"],"doSha-sUchanAH":["PL63uIhJxWbgiqIaVW9qlo9E0O6UvjpaAo","doSha-sUchanAH"],"ucchAraNam-shikShA":["PL63uIhJxWbghCHPkT_49XZ65-KFm0Jogi","ucchAraNam shikShA उच्चारणम् शिक्षा"],"stotra-gItAni":["PL63uIhJxWbgiXBCzEXB6qGpxOp7w6BXuc","stotra-gItAni  स्तोत्र-गीतानि"],"mantrAH":["PL63uIhJxWbghs31Rll3Ji0KNsETCkiBAo","मन्त्राः mantrAH"],"sangItam":["PL63uIhJxWbgilGQwQrhF5D7fdps5318Iw","sangItam सङ्गीतम्"],"vedavaapi-ullekhanam":["PL63uIhJxWbghuZDlqwRLpPoPPFDNQppR6","vedavaapi-ullekhanam"],"Loop":["PL63uIhJxWbghkj7cHPjtc1ShQpjvaBdCc","Loop"],"vaidika-chitrANi":["PL63uIhJxWbggNfBxsODBTQ6IgPcu0A3N9","vaidika-chitrANi वैदिक-चित्राणि"],"vairAgyam":["PL63uIhJxWbggHAON-s8hoDcM6UAwQg55c","vairAgyam वैराग्यम् ब्रह्म"],"punar-agny-AdhAnam":["PL63uIhJxWbgizlNgwxhytJg3Ud11xukGu","punar-agny-AdhAnam पुनर्+आधानम्"],"dIxA":["PL63uIhJxWbghwKB8OluzZasBJy27JzKNE","dIxA दीक्षा"],"iShTiH":["PL63uIhJxWbghQhEvlb5krUeS7-2r_it9p","इष्टिः iShTiH"],"videshe-saMskRtam":["PL63uIhJxWbgitYykHbdoS6aRLWZj_d8HY","videshe saMskRtam विदेशे संस्कृतम्"],"agnihotram":["PL63uIhJxWbggQQaTFV-5h2aroz8uGriDs","agnihotram अग्निहोत्रम्"],"vastra-dharaNam":["PL63uIhJxWbghCXotzYwsorj5tF-Yf5Uvp","vastra-dharaNam वस्त्र-धरणम्"],"bhAShA":["PL63uIhJxWbgi74oOWYhKVcQAWEOvr_cI4","bhAShA भाषा"],"rape-defence":["PL63uIhJxWbghDGISqHQ-k4WjBkG3Zi0a1","rape defence"],"saMskRta-grAmaH":["PL63uIhJxWbgizzztZNrRgNktXSCbY5woU","saMskRta-grAmaH"],"mudrA":["PL63uIhJxWbgjXWcTcecxB7-enGoZUQo3M","mudrA मुद्रा"],"shAstra-nirvachanam":["PL63uIhJxWbgiqzgAmyurilxyLVb1U-6WW","shAstra-nirvachanam शास्त्र-निर्वचनम्"],"mlecCha-vyAkhyA":["PL63uIhJxWbggkSBvMvf9UijnLAcbAdaKN","mlecCha-vyAkhyA म्लेच्छ-व्याख्या"],"saMskRtena-bodhanam":["PL63uIhJxWbggJQnlV6RwTU_INNGsPT1vT","saMskRtena bodhanam संस्कृतेन-बोधनम्"],"suraxaa":["PL63uIhJxWbgjmgzSGJiHKh_up-PIXCuH4","suraxaa"],"veshaH":["PL63uIhJxWbgidmsfycA42f1VWpSHgFzTf","वेशः veshaH"],"samskRta-bhAShaNa-shailI":["PL63uIhJxWbgjSK_uCnJy82qgUJS5FS5j9","samskRta-bhAShaNa-shailI संस्कृत-भाषण-शैली"],"weapons":["PL63uIhJxWbghExzqYL1_RCkX74z5Ie95v","weapons शस्त्राणि"],"parivAraH":["PL63uIhJxWbgglbUVyTQ0uBqCjsa7463hs","parivAraH परिवारः"],"vaishvAsiH":["PL63uIhJxWbgh8pL1BUFACKbA_VZR_qCYF","vaishvAsiH वैश्वासिः"],"Adhunika-samskRta-gItAni":["PL63uIhJxWbgiYhkquHyDbg8xuIEBv38aL","Adhunika-samskRta-gItAni संस्कृत-गीतानि आधुनिकानि"],"devAlaya-sthApanam":["PL63uIhJxWbghJ0cqhJd_zmO1tFS_Mp8xo","devAlaya-sthApanam देवालय-स्थापनम्"],"yoga":["PL63uIhJxWbghd6I94rU8YhcpB3vshsOKf","yoga योगः"],"pretonmAdaH":["PL63uIhJxWbgiVdaCaEZGNiyXkOOCHB7h4","pretonmAdaH"],"aupAsanam":["PL63uIhJxWbgj98sDeWHQJmrKvBcirnf_9","aupAsanam औपासनम्"],"alaukika-shaktiH":["PL63uIhJxWbggl04_jUJwUheR-39bEsMlI","alaukika-shaktiH अलौकिक-शक्तिः"],"sangIta-nirvachanam":["PL63uIhJxWbgjH5zpT_4Cb1oLOfChpnqdv","sangIta-nirvachanam सङ्गीत-निर्वचनम्"],"dog-defence":["PL63uIhJxWbgiJJka1BDB5oEOXcmvPgr9T","dog defence शुनकेभ्यो रक्षा"],"dharma-rakShA":["PL63uIhJxWbgjW_vrV4OkHgX4Wwa22EbzA","dharma-rakShA धर्म-रक्षा"],"japanology":["PL63uIhJxWbgiY43h7s2WuqETlq5JGfBZT","japanology"],"pAlI":["PL63uIhJxWbghBxTHmlbgAvBIgQAX_TjRx","pAlI पाळी"],"sarala-bAla-bodhaH":["PL63uIhJxWbgj1kOrvzDRSvH1S9r1VjT6e","sarala-bAla-bodhaH सरल-बाल-बोधः"],"academic-rot":["PL63uIhJxWbgjZMWgNmKzfuPTQsaxV3tjh","academic rot"],"kalAvida-caritram":["PL63uIhJxWbghMufWe8azyQvfHn5jLqXwv","kalAvida-caritram कलाविद-चरित्रम्"],"dance-music":["PL63uIhJxWbgiF2MTSFaj8ZFZlzFikxXg6","नृत्य-गीतम् dance music"],"marUnmAdaH":["PL63uIhJxWbgg2OqPt0_Inj2H_CNfEcWeB","marUnmAdaH"],"homeschooling":["PL63uIhJxWbggOncjkMglX2bv1zsphNiT6","homeschooling गृहशिक्षणम्"],"faarsi-Chandas":["PL63uIhJxWbghmiZAmuTtVDfAYgMFQXw8g","पारसीक-छन्दः faarsi-Chandas"],"bAla-saMskRtam":["PL63uIhJxWbghx38N2QJPrVPcLOBN8HUQi","bAla-saMskRtam बाल-संस्कृतम्"],"pratimAla":["PL63uIhJxWbggIyDszrwN-LvEM6pd4fvbr","pratimAla प्रतिमाला"],"prAchIna-bhAratIya-tantrasiddhiH":["PL63uIhJxWbggzqiSp0ImD8veo0Zyxee7D","prAchIna-bhAratIya-tantrasiddhiH प्राचीन-भारतीय-तन्तर-सिद्धि"],"shishu-pAlanam":["PL63uIhJxWbgjrTA2D26FIgQWMPebnuwQl","शिशु-पालनम् shishu-pAlanam"],"biology":["PL63uIhJxWbghvZBS2KOTTD5IGpFLKnj6t","biology जीवशास्त्रम्"],"Pagans":["PL63uIhJxWbghcazTin6nFakwYo0EZd-aG","Pagans"],"raudram":["PL63uIhJxWbgg8tNu2JCJ0Hn8reqtjTepp","रौद्रम् raudram"],"videshe-bhArata-darshanam":["PL63uIhJxWbghvnyZOFexTRXtx0hW0SXLl","videshe bhArata-darshanam विदेशे भारत-दर्शनम्"],"vijJNAna-pradarshanam":["PL63uIhJxWbgigK-t7_VIQogeosBLK-bf7","vijJNAna-pradarshanam विज्ञान-प्रदर्शनम्"],"kArmika-kaushalam":["PL63uIhJxWbgjJ9Qw0LE24ItFzYzhyFeY-","kArmika-kaushalam कार्मिक-कौशलम्"],"mahAtmAnaH-paNDitAshca":["PL63uIhJxWbgiO5oa2H9AYoPcKWkTR9lVq","महात्मानः mahAtmAnaH paNDitAshca"],"Hindu-influence-in-japan":["PL63uIhJxWbgh4Lfdsu5ctrSZ7WYY7Xi8J","Hindu influence in japan जापानदेशे वैदिकप्रभावः"],"shinTo":["PL63uIhJxWbgioZxXS5zUMvsdVUVg8-t9F","shinTo शिण्टोसम्प्रदायः"],"veda-shailI-shAkhAH":["PL63uIhJxWbggXl0JZBmuPlb36D_twYV-4","वेद-शैली शाकाश् च veda-shailI shAkhAH"],"kalA-nirvachanam":["PL63uIhJxWbgg4ay0TROGc2DhmLqPaR0cl","kalA-nirvachanam कला-निर्वचनम्"],"vishiShTA-upajAtiH":["PL63uIhJxWbgi4KIgAtjGfL3zVerQ3J9Mv","विशिष्टा उपजातिः vishiShTA upajAtiH"],"yuddha-kalA":["PL63uIhJxWbgi7NhpT11aClZDrTKrVUodw","yuddha-kalA युद्ध-कला"],"ice-skating-tutorials":["PL63uIhJxWbgizbFKZUPGnBxkWg14sycg4","ice skating tutorials"],"prAdeshikaH-upabhAShAH":["PL63uIhJxWbgglqr1xZ9c7DDtCtDMghx5v","prAdeshikaH upabhAShAH प्रादेशिका उक-भाषाः"],"gurukulAni":["PL63uIhJxWbgjpQhSwfAmSt2p_TqqWLGha","gurukulAni गुरुकुलानि"],"vIra-shAnta":["PL63uIhJxWbgjZ2qBpeHrHoEtI6T5oSK1W","vIra-shAnta वीर-शान्त"],"prani-snehaH":["PL63uIhJxWbgjNkzXh4hobHTjEn8DBRLSl","पाणि-स्नेहः prani-snehaH"],"yajnaH":["PL63uIhJxWbgi789QL5co92Imp-8PZ6sB_","yajnaH यज्ञः"],"bhAratIyaH-itihAsaH":["PL63uIhJxWbgh2kkO61a9ooWjrODeg53lb","भारतीयः इतिहासः bhAratIyaH itihAsaH"],"purANam":["PL63uIhJxWbgi4fld0_M8NXv_G1JLRXdAs","पुराणम् purANam"],"karNATaka-rAga-parichayaH":["PL63uIhJxWbgjf9Rx_xodMZWVyApWUgw9s","karNATaka-rAga-parichayaH कर्णाटक-राग-परिचयः"],"saMskRta-bAla-kathAH":["PL63uIhJxWbghjYx3V_a_itWwHCnjgEQ1I","संस्कृत-बालकथाः saMskRta-bAla-kathAH"],"yuddha-kathA":["PL63uIhJxWbgiomRNuEcu-4jgBepRVrQiG","युद्धकथा yuddha-kathA"],"kUDiyaTTam":["PL63uIhJxWbgjNa77O5DLqRZIwnLHOOIEJ","कूडियट्टम् kUDiyaTTam"],"kannaDa-Chandas":["PL63uIhJxWbgg0sGWHfrx0sUqKOoxC8CtA","kannaDa-Chandas ಕನ್ನಡ ಛನ್ದಸ್ಸು"],"saMskRta-kavi-sammelanam":["PL63uIhJxWbghn6AQOC4Ntw5tu6O9uXwxW","saMskRta-kavi-sammelanam  कविसम्मेलनम्"],"26-utkRti":["PL63uIhJxWbgguYELs81e-aAGe7K_v9-Go","26 utkRti उत्कृतिः (वृत्तोच्चारणं विश्वासेन)"],"viShamA":["PL63uIhJxWbgjLn-xQasLcdYJav4wLUlfE","viShamA विषमा (वृत्तोच्चारणं विश्वासेन)"],"SzXUKmou":["PL63uIhJxWbgj2rnFthYeNGkF5SzXUKmou","२२ आकृतिः (वृत्तोच्चारणं विश्वासेन)"],"Fb6Sf6Zm":["PL63uIhJxWbgjp7eMH-rBE4DYSFb6Sf6Zm","२१  प्रकृतिः (वृत्तोच्चारणं विश्वासेन)"],"AShTi":["PL63uIhJxWbgiadkje4imkYqtOibtxciXJ","१६ AShTi आष्टिः (वृत्तोच्चारणं विश्वासेन)"],"mata-nirvachanam":["PL63uIhJxWbgiBXLcWPgtz2qgvM4II3Ygw","mata-nirvachanam मत-निर्वचनम्"],"nRtya-pradarshanam":["PL63uIhJxWbggNh_SVMcvlHCgCHir2Bly2","nRtya-pradarshanam भारतीय-नृत्य-प्रदर्शनम्"],"nRtya-gItAni":["PL63uIhJxWbgigLjE3S4Nsl0DuPgeAKOd-","नृत्य-गीतानि nRtya-gItAni"],"saMskRta-rUpakANi":["PL63uIhJxWbgi13qnczu16t2Biv45mwQ4m","saMskRta rUpakANi संस्कृतरूपकाणि"],"kRti":["PL63uIhJxWbgjcNDCcwXaf5uS9qfEKxfKg","२० कृतिः kRti (वृत्तोच्चारणं विश्वासेन)"],"mAnava-sambandhAH":["PL63uIhJxWbgh9FivjYzSDhklNoQQwfj1S","mAnava-sambandhAH मानव-सम्बन्धाः"],"atijagatI":["PL63uIhJxWbggGNrNUuXd3k-B7MVj4_7qp","१३ अतिजगती atijagatI (विश्वासस्य वृत्तोच्चारणम्)"],"hindutvam":["PL63uIhJxWbgjD6wtyaXMzmfJCUmxfO_XS","hindutvam हिन्दुत्वम्"],"mAtrA-Chandas":["PL63uIhJxWbgjs8q4FC9gxvD1e0C93YaiQ","मात्राछन्दःसामान्यम mAtrA-Chandas (वृत्तोच्चारणं विश्वासेन)"],"nirAgraha-matAni":["PL63uIhJxWbghJp8WU2UJ3jsauk4VJ3z-4","निराग्रहमतानि nirAgraha-matAni"],"niShAdAH":["PL63uIhJxWbgiydAbivzH2LkeJ0rHzaAwC","niShAdAH निषादाः"],"dhRtiH":["PL63uIhJxWbgiKaRuuUyfrDKibPeES9cAo","१८ धृतिः dhRtiH (वृत्तोच्चारणं विश्वासेन)"],"ILMPaYEP":["PL63uIhJxWbgjLKQhWTahYv6wFILMPaYEP","१५ अतिशक्वरी (वृत्तोच्चारणं विश्वासेन)"],"anuShTubh":["PL63uIhJxWbgi4-l2f_BzNrnoQGvRR_Xki","८ anuShTubh अनुष्टुभ् (वृत्तोच्चारणं विश्वासेन)"],"saMskRta-sAhitya-avadhAnam":["PL63uIhJxWbggzaQ4H7Ofp348jzCq67Sfj","संस्कृत-साहित्य+अवधानम् saMskRta sAhitya-avadhAnam"],"bhAratIya-chAturI":["PL63uIhJxWbgg28yARNmynHPXFY2Za9H3d","bhAratIya-chAturI भारतीय-चातुरि"],"ardhasama-avaitAlIya":["PL63uIhJxWbggSaSwpWlNyD-1ha_pYwSWa","ardhasama-avaitAlIya अर्धसम-अवैतालीय (वृत्तोच्चारणं विश्वासेन)"],"saMskArAH-kalpaH":["PL63uIhJxWbggtEJTjsgLTrlUFVnGMvNUA","संस्काराः saMskArAH कल्पः kalpaH"],"yAtrAH":["PL63uIhJxWbgjt0Q9NsMXscuGjeDHJiYg7","यात्राः विश्वासस्य  yAtrAH"],"vempaTi-kuTumba-shAstrI-meghadUtam":["PL63uIhJxWbghzw4SgXDtzF4z94WYiFk0B","vempaTi-kuTumba-shAstrI-meghadUtam"],"shArIrikam":["PL63uIhJxWbghgSa8uU2OgDD1huJAypeUk","shArIrikam शारीरिकम्।"],"X75z2V52":["PL63uIhJxWbghYVJlCEAVPvWI2X75z2V52","तर्कसङ्ग्रहः - देवदत्तपाटिल-पाठनम्"],"atyASThTI":["PL63uIhJxWbghBgK8WpiYU7iz_-46VNbjb","१७ atyASThTI अत्याष्टी (वृत्तोच्चारणं विश्वासेन)"],"prANi-yuddhAni":["PL63uIhJxWbgj7tfZh17Wn-VyCFiKD7VC4","प्राणियुद्धानि prANi-yuddhAni"],"bhArata-surakShA":["PL63uIhJxWbgjFebkmP8ZAANKzDtr2F_Se","bhArata-surakShA"],"chaupadii":["PL63uIhJxWbghxm4GopX4NnrAg_r4sXbKK","chaupadii"],"saMskRta-prachAraH":["PL63uIhJxWbghc-VCxCoX5KgCtH0Gyba1I","संस्कृतप्रचारः saMskRta-prachAraH"],"y-81aFDe":["PL63uIhJxWbggv69JqNDZU4ZP2y-81aFDe","आधुनिकस्ंस्कृतगीतानि"],"romAnchanam":["PL63uIhJxWbgg-FdB7fGJ4LSKG1G6yy_MP","romAnchanam रोमाञ्चनम्"],"shAstrIya-bhaktiH":["PL63uIhJxWbgjvqkwLzBxwdZXxIktEp-rB","shAstrIya-bhaktiH"],"trance-magnatA":["PL63uIhJxWbghbYG33FY-XQ4qNx7msdIKJ","trance magnatA"],"vyAyAmaH-patanam":["PL63uIhJxWbghO2V3hL9YgSkImLnwOAS3N","vyAyAmaH - patanam"],"janapadagItam":["PL63uIhJxWbghKLBNf2w-K7ulEtIrZkWIn","janapadagItam"],"Dyhof7Cy":["PL63uIhJxWbgi_XuOp-uBAFtDMDyhof7Cy","१४ शक्वरी  (वृत्तोच्चारणं विश्वासेन)"],"jagatI":["PL63uIhJxWbgiAudCYHEqBZE-rf1p_BQHR","१२ जगती jagatI (वृत्तोच्चारणं विश्वासेन)"],"triShTubh":["PL63uIhJxWbgiKNeLuHjxsw5qunQfg_IgG","११ triShTubh त्रिष्टुभ् (वृत्तोच्चारणं विश्वासेन)"],"vishvAsasya-padyAni":["PL63uIhJxWbggCXNcVqrdlUJEIOdlcg2Wx","vishvAsasya padyAni"],"ajitasya-vyAkaraNa-vichAraH":["PL63uIhJxWbggkS7uu6UEhdMBiy16EZpBY","ajitasya vyAkaraNa-vichAraH"],"AryA-uchchAraNam-vishvAsena":["PL63uIhJxWbgjQsgLRm43vGmJnXhNRg14D","AryA-uchchAraNam आर्योच्चारणम् vishvAsena (वृत्तोच्चारणं विश्वासेन)"],"ardhasama-vaitAlIya":["PL63uIhJxWbgjIX2QW9FKqtsEavXNBdZND","ardhasama-vaitAlIya अर्धसम-वैतालीय (वृत्तोच्चारणं विश्वासेन)"],"saMbhAShaNa-abhyAsaH":["PL63uIhJxWbgg0Og4FVWNPCjp1h1txWtDp","saMbhAShaNa-abhyAsaH"],"anuShThAnam":["PL63uIhJxWbgjGGUfpzFQAP6luEGVTz2Wo","anuShThAnam"],"abhAratIya-bhAShitam-saMskRtam":["PL63uIhJxWbgjl2696pPraV_7kWpzKXGY3","abhAratIya-bhAShitam saMskRtam"],"bauddha-mantrANi":["PL63uIhJxWbghmcdtG6Y18XlQKtQqNEUoM","bauddha-mantrANi"],"vishvAsasya-vyAkaraNa-parichayaH":["PL63uIhJxWbgh7SPHEFyvZS3yzvREBRFsS","vishvAsasya vyAkaraNa-parichayaH"],"artha-alankAra-pAThaH":["PL63uIhJxWbgg78XWEXOG8OVvl_DuIJs20","अर्थालङ्कार-पाठः artha-alankAra-pAThaH"],"vishvAsasya-mantra-vachanam":["PL63uIhJxWbgiev8AbXvD3QkSD_WQbDpA1","vishvAsasya mantra-vachanam"],"atidhRti":["PL63uIhJxWbgjt7hSz2RNiDokXHQ0gHgg3","१९ अतिधृतिः atidhRti (वृत्तोच्चारणं विश्वासेन)"],"vAdya-vishvam":["PL63uIhJxWbghMx6o_MV48ZvNOpY-JWgOE","vAdya-vishvam"],"mantrANAm-Adhunikavachanam":["PL63uIhJxWbgjur7CTKLqStkajsC0Mf-ZR","mantrANAm Adhunikavachanam"],"veda-mantrAH":["PL63uIhJxWbgiV0yWEg4LCO409WhxmQalV","veda-mantrAH"],"nRtyam":["PL63uIhJxWbgjI3Qy_GzsG-H1hNb4m6RvZ","nRtyam नृत्यम् - बोधनम्"],"sa-nRtya-vAdya-veda-mantrANi":["PL63uIhJxWbggWCCLKBDCPjyLlX9oF98dr","sa-nRtya-vAdya-veda-mantrANi नृत्येन वेदाभिनयः"],"vAdya-bhAratIyam":["PL63uIhJxWbggFt3i8Q_8DIYw_3JiohuDa","vAdya-bhAratIyam"],"B0XwZkBP":["PL63uIhJxWbgiD5NdTJaQ7LZWTB0XwZkBP","सायिवर्यस्य विचाराः"],"Raghu":["PL63uIhJxWbginq4mLZ6egOxEa7QAiRa1d","Raghu"],"AvishkAra":["PL63uIhJxWbghbRx5Lx_a8sqLpLM7UgRli","AvishkAra"],"Ananda":["PL63uIhJxWbgi5odrXXEFXsJ4yyjh70Jog","Ananda"],"hAsya":["PL63uIhJxWbgh-NFaUnTI4PA13sYP34mv7","hAsya हास्यम्"],"tantrAmsha-parichayaH":["PL63uIhJxWbgg3yJqzeh8kCxMo55YUX50F","tantrAmsha-parichayaH"],"saMskRRita-vyAkaraNa-shikShA":["PL85611E00B4685C5E","saMskRRita-vyAkaraNa-shikShA"],"upoanyAsa":["PL1A459B750EA4455A","upoanyAsa"],"vishvAsasya-daivikam":["PLA4B795A3AADD3D10","vishvAsasya daivikam"],"vishvAsasya-saMskRRita-dhArA":["PL2C8AF92DE68B9AFD","vishvAsasya saMskRRita-dhArA"],"upaniShat":["PL84411C9EB8AE0634","upaniShat"],"saMskRRitaM":["PL723A2430FA4B8FD0","saMskRRitaM"],"vishvaM":["PL457D5345A87672F8","vishvaM"],"shRNgAra-rasa":["PL3A89D41E179931FD","shRNgAra-rasa शृङ्गाररसः"],"shAnta-rasa":["PL81E939CC4A37CC43","shAnta-rasa"],"raudra-rasa":["PL15D9F42CC56229D9","raudra-rasa"],"adbhuta-rasa":["PLADEA3B94C0129539","adbhuta-rasa"],"vIra-rasa":["PL2F9464D0AF046F4F","vIra-rasa वीर-रसः"],"Favorites":["FLaW_zLS-hoBprSNfSnbkJ1w","Favorites"],"science":["PLDD369AC131882DCC","science"]};
  const DEFAULT_ARCHIVE_ITEM = "vishvasa-videos";
  const DEFAULT_TSV_CANDIDATES = [
    "../yt-map.tsv",
    "/conversations/YT/private/yt-map.tsv",
    "yt-map.tsv",
  ];
  let allGroups = [];
  let totalVideos = 0;
  let hydrated = false;
  let comboActiveIdx = -1;
  const $ = (id) => document.getElementById(id);
  function escHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function normFold(s) {
    return String(s || "")
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase();
  }
  function setStatus(html, isError) {
    const el = $("yt-status");
    if (!el) return;
    el.className = isError ? "cl-status cl-error" : "cl-status";
    el.innerHTML = html;
  }
  function fetchTextWithFallback(url) {
    if (typeof fetch === "function" && location.protocol !== "file:") {
      return fetch(url, { cache: "no-cache" }).then((resp) => {
        if (!resp.ok) throw new Error("HTTP " + resp.status + " for " + url);
        return resp.text();
      });
    }
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("GET", url, true);
      xhr.onload = () => {
        if (xhr.status === 0 || (xhr.status >= 200 && xhr.status < 300)) resolve(xhr.responseText);
        else reject(new Error("XHR " + xhr.status + " for " + url));
      };
      xhr.onerror = () => reject(new Error("XHR network error for " + url));
      xhr.send();
    });
  }
  async function loadTsvText() {
    const params = new URLSearchParams(location.search);
    const custom = params.get("tsv");
    const candidates = custom ? [custom, ...DEFAULT_TSV_CANDIDATES] : DEFAULT_TSV_CANDIDATES;
    let lastErr = null;
    for (const url of candidates) {
      try {
        const txt = await fetchTextWithFallback(url);
        if (txt && txt.includes("yt_id")) return { url, txt };
      } catch (err) {
        lastErr = err;
      }
    }
    throw lastErr || new Error("Could not load yt-map.tsv");
  }
  function sitePathToUrl(sitePath) {
    const clean = (sitePath || "").trim();
    if (!clean) return "";
    const idx = clean.indexOf("/content/");
    let rel = idx >= 0 ? clean.slice(idx + "/content/".length) : clean.replace(/^vishvAsa\.github\.io\/content\//, "");
    rel = rel.replace(/(^|\/)_?index\.md$/, "$1").replace(/\.md$/, "");
    if (!rel.startsWith("/")) rel = "/" + rel;
    if (!rel.endsWith("/")) rel += "/";
    return rel;
  }
  function archiveFileToUrl(archiveUrls, archiveFile) {
    let item = DEFAULT_ARCHIVE_ITEM;
    const m = (archiveUrls || "").match(/archive\.org\/details\/([^/\s]+)/);
    if (m) item = m[1];
    return "https://archive.org/download/" + encodeURIComponent(item) + "/" + archiveFile;
  }
  function parseTsv(txt) {
    const lines = txt.replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim().length > 0);
    if (lines.length < 2) throw new Error("yt-map.tsv has no data rows");
    const headers = lines[0].split("\t");
    const idxOf = (name) => headers.indexOf(name);
    const iId = idxOf("yt_id");
    const iUrl = idxOf("yt_url");
    const iArchUrls = idxOf("archive_urls");
    const iArchFile = idxOf("archive_file");
    const iSite = idxOf("site_path");
    const iTitle = idxOf("title");
    if (iId < 0 || iArchFile < 0 || iTitle < 0) {
      throw new Error("Unexpected TSV header: " + lines[0]);
    }
    const groupsMap = new Map();
    let count = 0;
    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split("\t");
      const ytId = (cols[iId] || "").trim();
      if (!ytId) continue;
      const archFile = (cols[iArchFile] || "").trim();
      const parts = archFile.split("/");
      const slug = parts.length > 1 && parts[0] ? parts[0] : "no-playlist";
      const base = parts[parts.length - 1] || "";
      const dm = base.match(/^(\d{4}-\d{2}-\d{2})_/);
      const date = dm ? dm[1] : "";
      const title = (cols[iTitle] || ytId).trim();
      const ytUrl = (iUrl >= 0 && cols[iUrl] ? cols[iUrl].trim() : "") || ("https://www.youtube.com/watch?v=" + ytId);
      const archUrls = iArchUrls >= 0 ? (cols[iArchUrls] || "").trim() : "";
      const sitePath = iSite >= 0 ? (cols[iSite] || "").trim() : "";
      if (!groupsMap.has(slug)) {
        const meta = PLAYLIST_META[slug];
        const plTitle = slug === "no-playlist" ? "No playlist" : (meta ? meta[1] : slug);
        const plId = meta ? meta[0] : null;
        groupsMap.set(slug, { slug, plTitle, plId, items: [] });
      }
      groupsMap.get(slug).items.push({
        ytId,
        ytUrl,
        archFile,
        archUrl: archiveFileToUrl(archUrls, archFile),
        sitePath,
        siteUrl: sitePathToUrl(sitePath),
        date,
        title,
      });
      count++;
    }
    const groups = Array.from(groupsMap.values());
    groups.sort((a, b) => {
      if (a.slug === "no-playlist") return 1;
      if (b.slug === "no-playlist") return -1;
      return a.slug.toLowerCase().localeCompare(b.slug.toLowerCase());
    });
    for (const g of groups) {
      g.items.sort((a, b) => {
        const dc = (b.date || "").localeCompare(a.date || "");
        return dc !== 0 ? dc : a.ytId.localeCompare(b.ytId);
      });
    }
    return { groups, count };
  }
  function populatePlaylistSelect() {
    const sel = $("yt-pl");
    if (!sel) return;
    sel.innerHTML = '<option value="">All playlists (' + allGroups.length + ")</option>";
    for (const g of allGroups) {
      const opt = document.createElement("option");
      opt.value = g.slug;
      opt.textContent = g.plTitle + " (" + g.items.length + ") [" + g.slug + "]";
      sel.appendChild(opt);
    }
  }
  function syncUrlParams(q, pl) {
    try {
      const p = new URLSearchParams(location.search);
      if (q) p.set("q", q); else p.delete("q");
      if (pl) p.set("playlist", pl); else p.delete("playlist");
      const qs = p.toString();
      const target = location.pathname + (qs ? "?" + qs : "") + location.hash;
      if (target !== location.pathname + location.search + location.hash) {
        history.replaceState(null, "", target);
      }
    } catch (_e) {}
  }
  function renderComboList(filterText) {
    const sel = $("yt-pl");
    const list = $("yt-pl-list");
    if (!sel || !list) return;
    const needle = normFold(filterText || "").trim();
    const opts = Array.from(sel.options).filter((o) => {
      if (!needle) return true;
      return normFold(o.textContent).includes(needle) || normFold(o.value).includes(needle);
    });
    comboActiveIdx = opts.length > 0 ? 0 : -1;
    list.innerHTML = opts.map((o, idx) =>
      '<div class="cl-combo-opt' + (idx === 0 ? " active" : "") + '" role="option" data-val="' + escHtml(o.value) + '">' + escHtml(o.textContent) + "</div>"
    ).join("");
  }
  function selectPlaylistValue(val, applyRender) {
    const sel = $("yt-pl");
    const inp = $("yt-pl-combo");
    const list = $("yt-pl-list");
    if (sel) sel.value = val || "";
    if (inp) {
      if (!val) inp.value = "";
      else {
        const match = sel ? Array.from(sel.options).find((o) => o.value === val) : null;
        inp.value = match ? match.textContent : val;
      }
    }
    if (list) list.classList.remove("open");
    if (applyRender) render();
  }
  function render() {
    const qInput = $("yt-q");
    const plSel = $("yt-pl");
    const q = (qInput ? qInput.value : "").trim();
    const plFilter = plSel ? plSel.value : "";
    syncUrlParams(q, plFilter);
    const needle = normFold(q);
    const filteredGroups = [];
    let matchedVideos = 0;
    for (const g of allGroups) {
      if (plFilter && g.slug !== plFilter) continue;
      const plHay = normFold(g.plTitle + " " + g.slug + " " + (g.plId || ""));
      const plMatches = needle && plHay.includes(needle);
      const items = !needle || plMatches
        ? g.items
        : g.items.filter((it) => normFold(it.date + " " + it.title + " " + it.ytId + " " + it.archFile + " " + it.sitePath).includes(needle));
      if (items.length > 0) {
        filteredGroups.push({ ...g, items });
        matchedVideos += items.length;
      }
    }
    const sumEl = $("yt-summary");
    if (sumEl) {
      sumEl.style.display = "flex";
      sumEl.innerHTML =
        "<span>Showing <strong>" + matchedVideos + "</strong> of " + totalVideos +
        " archived videos across <strong>" + filteredGroups.length + "</strong> of " + allGroups.length + " playlists</span>" +
        '<span class="cl-sub-note">Sorted reverse-chronologically per playlist</span>';
    }
    const tocWrap = $("yt-toc-wrap");
    if (tocWrap) {
      if (filteredGroups.length > 1) {
        const links = filteredGroups.map((g) =>
          '<div><a href="#pl-' + escHtml(g.slug) + '">' + escHtml(g.plTitle) + '</a> <span class="cl-badge">' + g.items.length + "</span></div>"
        ).join("");
        tocWrap.innerHTML =
          '<details class="yt-toc"><summary>Playlists (' + filteredGroups.length + ')</summary><div class="yt-toc-grid">' + links + "</div></details>";
      } else {
        tocWrap.innerHTML = "";
      }
    }
    const secEl = $("yt-sections");
    if (!secEl) return;
    if (filteredGroups.length === 0) {
      secEl.innerHTML = '<div class="cl-empty">No matching archived videos.</div>';
      return;
    }
    const html = filteredGroups.map((g) => {
      const plLink = g.plId
        ? '<a href="https://www.youtube.com/playlist?list=' + escHtml(g.plId) + '" target="_blank" rel="noopener">YouTube playlist</a> · '
        : "";
      const lis = g.items.map((it) => {
        const siteLink = it.siteUrl ? ', <a href="' + escHtml(it.siteUrl) + '">Notes</a>' : "";
        return (
          '<li><span class="cl-nowrap">' + escHtml(it.date || "undated") + "</span> — " +
          '<a href="' + escHtml(it.archUrl) + '" target="_blank" rel="noopener">' + escHtml(it.title) + "</a> " +
          '(<a href="' + escHtml(it.ytUrl) + '" target="_blank" rel="noopener">YT</a>' + siteLink + ")</li>"
        );
      }).join("");
      return (
        '<details open class="yt-pl-section" id="pl-' + escHtml(g.slug) + '">' +
        "<summary>" + escHtml(g.plTitle) + '<span class="cl-badge">' + g.items.length + '</span> <span class="cl-badge">' + escHtml(g.slug) + "</span></summary>" +
        '<div class="cl-sub-note">' + plLink + "Archive folder: <code>" + escHtml(g.slug) + "/</code></div>" +
        '<ul class="yt-video-list">' + lis + "</ul>" +
        "</details>"
      );
    }).join("");
    secEl.innerHTML = html;
  }
  function wireDelegation() {
    document.addEventListener("input", (e) => {
      const t = e.target;
      if (!t) return;
      if (t.id === "yt-q") {
        render();
      } else if (t.id === "yt-pl-combo") {
        const list = $("yt-pl-list");
        renderComboList(t.value);
        if (list) list.classList.add("open");
      }
    });
    document.addEventListener("focusin", (e) => {
      if (e.target && e.target.id === "yt-pl-combo") {
        const inp = e.target;
        const list = $("yt-pl-list");
        renderComboList(inp.value);
        if (list) list.classList.add("open");
      }
    });
    document.addEventListener("keydown", (e) => {
      const t = e.target;
      if (!t) return;
      if (t.id === "yt-q" && e.key === "Escape") {
        t.value = "";
        render();
      } else if (t.id === "yt-pl-combo") {
        const list = $("yt-pl-list");
        const opts = list ? Array.from(list.querySelectorAll(".cl-combo-opt")) : [];
        if (e.key === "ArrowDown" && opts.length) {
          e.preventDefault();
          comboActiveIdx = (comboActiveIdx + 1) % opts.length;
          opts.forEach((o, i) => o.classList.toggle("active", i === comboActiveIdx));
          opts[comboActiveIdx].scrollIntoView({ block: "nearest" });
        } else if (e.key === "ArrowUp" && opts.length) {
          e.preventDefault();
          comboActiveIdx = (comboActiveIdx - 1 + opts.length) % opts.length;
          opts.forEach((o, i) => o.classList.toggle("active", i === comboActiveIdx));
          opts[comboActiveIdx].scrollIntoView({ block: "nearest" });
        } else if (e.key === "Enter") {
          e.preventDefault();
          const chosen = opts[comboActiveIdx] || opts[0];
          selectPlaylistValue(chosen ? chosen.getAttribute("data-val") : "", true);
        } else if (e.key === "Escape") {
          if (list) list.classList.remove("open");
        }
      }
    });
    document.addEventListener("click", (e) => {
      const t = e.target;
      if (!t) return;
      const opt = t.closest ? t.closest("#yt-pl-list .cl-combo-opt") : null;
      if (opt) {
        selectPlaylistValue(opt.getAttribute("data-val") || "", true);
        return;
      }
      if (t.id === "yt-pl-clear") {
        selectPlaylistValue("", true);
        return;
      }
      if (t.id === "yt-show-btn") {
        render();
        return;
      }
      if (t.id === "yt-reset-btn") {
        if ($("yt-q")) $("yt-q").value = "";
        selectPlaylistValue("", true);
        return;
      }
      if (t.id === "yt-expand-all") {
        document.querySelectorAll("#yt-sections details.yt-pl-section").forEach((d) => { d.open = true; });
        return;
      }
      if (t.id === "yt-collapse-all") {
        document.querySelectorAll("#yt-sections details.yt-pl-section").forEach((d) => { d.open = false; });
        return;
      }
      if (!t.closest || !t.closest("#yt-pl-wrap")) {
        const list = $("yt-pl-list");
        if (list) list.classList.remove("open");
      }
    });
  }
  async function init() {
    if (hydrated) return;
    hydrated = true;
    wireDelegation();
    try {
      const { url, txt } = await loadTsvText();
      const parsed = parseTsv(txt);
      allGroups = parsed.groups;
      totalVideos = parsed.count;
      populatePlaylistSelect();
      const params = new URLSearchParams(location.search);
      const q = params.get("q");
      if (q && $("yt-q")) $("yt-q").value = q;
      const pl = params.get("playlist");
      if (pl) selectPlaylistValue(pl, false);
      setStatus("Loaded <code>" + escHtml(url) + "</code> (" + totalVideos + " videos, " + allGroups.length + " playlists).", false);
      render();
    } catch (err) {
      setStatus(
        "Failed to load <code>yt-map.tsv</code> (" + escHtml(err && err.message ? err.message : String(err)) +
        '). You can inspect the raw TSV directly: <a href="../yt-map.tsv">yt-map.tsv</a>.',
        true
      );
    }
  }
  document.addEventListener("sdThemeDone", init);
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(init, 250));
  } else {
    setTimeout(init, 250);
  }
})();
</script>
