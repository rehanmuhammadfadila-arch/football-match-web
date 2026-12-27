const API_BASE = "https://v3.football.api-sports.io";
let apiKey = "";
let selectedFixture = null;

const $ = (id) => document.getElementById(id);
const today = new Date();
$("matchDate").value = new Date(today.getTime()-today.getTimezoneOffset()*60000).toISOString().slice(0,10);

function message(text, type="") {
  const el=$("apiMessage"); el.textContent=text; el.className="message "+type;
}
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
async function api(path) {
  if(!apiKey) throw new Error("Masukkan API key terlebih dahulu.");
  const res=await fetch(API_BASE+path,{headers:{"x-apisports-key":apiKey}});
  if(!res.ok) throw new Error("HTTP "+res.status+" — periksa API key, kuota, dan akses endpoint.");
  const data=await res.json();
  if(data.errors && Object.keys(data.errors).length) throw new Error(JSON.stringify(data.errors));
  return data;
}
$("toggleKey").addEventListener("click",()=>{
  const input=$("apiKey"); input.type=input.type==="password"?"text":"password";
  $("toggleKey").textContent=input.type==="password"?"Tampilkan":"Sembunyikan";
});
$("saveKey").addEventListener("click",()=>{
  apiKey=$("apiKey").value.trim();
  message(apiKey?"API key tersimpan sementara di tab ini. Coba muat pertandingan.":"Masukkan API key terlebih dahulu.",apiKey?"ok":"error");
});

document.querySelectorAll(".tab").forEach(btn=>btn.addEventListener("click",()=>{
  document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b===btn));
  document.querySelectorAll(".view").forEach(v=>v.classList.add("hidden"));
  $("view-"+btn.dataset.view).classList.remove("hidden");
}));

$("loadMatches").addEventListener("click",loadMatches);
async function loadMatches(){
  const date=$("matchDate").value, league=$("leagueId").value.trim(), season=$("season").value.trim();
  if(!date){message("Pilih tanggal pertandingan.","error");return;}
  $("matchesList").innerHTML='<div class="panel">Sedang mengambil data pertandingan…</div>';
  try{
    const params=new URLSearchParams({date});
    if(league) params.set("league",league);
    if(season && league) params.set("season",season);
    const data=await api("/fixtures?"+params.toString());
    renderMatches(data.response||[]);
    message("Berhasil mengambil "+(data.results||0)+" pertandingan.","ok");
  }catch(e){$("matchesList").innerHTML='<div class="panel">'+escapeHtml(e.message)+'</div>';message(e.message,"error");}
}
function renderMatches(items){
  if(!items.length){$("matchesList").innerHTML='<div class="empty-state"><h3>Tidak ada pertandingan ditemukan</h3><p>Coba tanggal atau liga lain.</p></div>';return;}
  $("matchesList").innerHTML=items.map(f=>{
    const h=f.teams.home,a=f.teams.away, g=f.goals||{}, status=f.fixture.status.short;
    return `<article class="match-card">
      <div class="team"><img src="${escapeHtml(h.logo)}" alt=""><span>${escapeHtml(h.name)}</span></div>
      <div class="score">${g.home??"-"} : ${g.away??"-"}<small>${escapeHtml(status)} · ${escapeHtml(f.fixture.date.slice(11,16))} UTC</small></div>
      <div class="team away"><span>${escapeHtml(a.name)}</span><img src="${escapeHtml(a.logo)}" alt=""></div>
      <button class="btn btn-outline" data-fixture="${f.fixture.id}" data-home="${escapeHtml(h.name)}" data-away="${escapeHtml(a.name)}">Analisis</button>
    </article>`;
  }).join("");
  $("matchesList").querySelectorAll("[data-fixture]").forEach(b=>b.addEventListener("click",()=>{
    selectedFixture={id:b.dataset.fixture,home:b.dataset.home,away:b.dataset.away};
    $("homeTeam").value=selectedFixture.home;$("awayTeam").value=selectedFixture.away;
    document.querySelector('[data-view="analysis"]').click();runAnalysis();
  }));
}
$("demoMatches").addEventListener("click",()=>{
  $("matchesList").innerHTML=[
    ["Arsenal","Manchester City","15:00","Contoh"],
    ["Barcelona","Real Madrid","20:00","Contoh"],
    ["Inter","Juventus","21:00","Contoh"]
  ].map(m=>`<article class="match-card"><div class="team">${m[0]}</div><div class="score">VS<small>${m[2]} · ${m[3]}</small></div><div class="team away">${m[1]}</div></article>`).join("");
});

$("runAnalysis").addEventListener("click",runAnalysis);
async function runAnalysis(){
  const home=$("homeTeam").value.trim(),away=$("awayTeam").value.trim();
  if(!home||!away){$("analysisResult").innerHTML='<div class="panel empty-analysis">Masukkan nama kedua tim.</div>';return;}
  if(!selectedFixture || selectedFixture.home!==home || selectedFixture.away!==away){
    $("analysisResult").innerHTML=`<div class="panel"><h3>${escapeHtml(home)} vs ${escapeHtml(away)}</h3><p class="muted">Nama tim sudah dimasukkan. Pilih pertandingan dari daftar API untuk analisis statistik aktual. Data tim saja belum cukup untuk menghasilkan prediksi yang valid.</p></div>`;
    return;
  }
  $("analysisResult").innerHTML='<div class="panel">Mengambil statistik pertandingan…</div>';
  try{
    const [stats,events]=await Promise.all([
      api("/fixtures/statistics?fixture="+encodeURIComponent(selectedFixture.id)),
      api("/fixtures/events?fixture="+encodeURIComponent(selectedFixture.id))
    ]);
    const teams=stats.response||[];
    const statMap=teams.map(t=>({name:t.team.name,stats:Object.fromEntries((t.statistics||[]).map(s=>[s.type,s.value]))}));
    const goals=events.response.filter(e=>e.type==="Goal").length;
    $("analysisResult").innerHTML=`
      <div class="metric"><span>PERTANDINGAN</span><strong>${escapeHtml(home)} vs ${escapeHtml(away)}</strong></div>
      <div class="metric"><span>EVENT GOL</span><strong>${goals}</strong></div>
      ${statMap.map(t=>`<div class="metric"><span>${escapeHtml(t.name)}</span><strong>${escapeHtml(t.stats["Ball Possession"]??"—")}</strong><span>Penguasaan bola</span><p class="muted">Tembakan: ${escapeHtml(t.stats["Total Shots"]??"—")} · Tepat sasaran: ${escapeHtml(t.stats["Shots on Goal"]??"—")} · Corner: ${escapeHtml(t.stats["Corner Kicks"]??"—")}</p></div>`).join("")}
      <div class="panel"><h3>Ringkasan</h3><p class="muted">Data statistik ditampilkan sesuai cakupan penyedia. Nilai kosong berarti statistik tidak tersedia untuk pertandingan ini.</p></div>`;
  }catch(e){$("analysisResult").innerHTML=`<div class="panel">${escapeHtml(e.message)}</div>`;}
}

$("loadStandings").addEventListener("click",loadStandings);
async function loadStandings(){
  const league=$("standingLeague").value.trim(),season=$("standingSeason").value.trim();
  if(!league||!season){$("standingsTable").innerHTML="<p>Masukkan ID liga dan musim.</p>";return;}
  $("standingsTable").innerHTML="<p class='muted'>Mengambil klasemen…</p>";
  try{
    const data=await api("/standings?league="+encodeURIComponent(league)+"&season="+encodeURIComponent(season));
    const rows=data.response?.[0]?.league?.standings?.[0]||[];
    if(!rows.length){$("standingsTable").innerHTML="<p class='muted'>Data klasemen tidak tersedia.</p>";return;}
    $("standingsTable").innerHTML=`<table><thead><tr><th>#</th><th>Klub</th><th>Main</th><th>M</th><th>S</th><th>K</th><th>GM-GK</th><th>Poin</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${r.rank}</td><td>${escapeHtml(r.team.name)}</td><td>${r.all.played}</td><td>${r.all.win}</td><td>${r.all.draw}</td><td>${r.all.lose}</td><td>${r.all.goals.for}-${r.all.goals.against}</td><td><b>${r.points}</b></td></tr>`).join("")}</tbody></table>`;
  }catch(e){$("standingsTable").innerHTML=`<p class="message error">${escapeHtml(e.message)}</p>`;}
}
