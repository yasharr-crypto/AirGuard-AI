const $ = (id) => document.getElementById(id);
let current = { city: "Jabalpur", aqi: null, pm25: null, pm10: null, no2: null, o3: null };
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
function category(aqi){if(aqi<=50)return["Good","Air quality is satisfactory.","#64e2bd"];if(aqi<=100)return["Moderate","Acceptable for most people; sensitive people should take care.","#e5d66c"];if(aqi<=150)return["Unhealthy for sensitive groups","Sensitive people should reduce prolonged outdoor exertion.","#f5a45e"];if(aqi<=200)return["Poor","Limit prolonged outdoor activity and reduce exposure.","#e87578"];if(aqi<=300)return["Very poor","Avoid strenuous outdoor activity; protect indoor air.","#bd83db"];return["Severe","Stay indoors when possible and follow local health advisories.","#a56dd8"]}
function setText(id,val){$(id).textContent=val}
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2400)}
function pmValue(v){return Number.isFinite(v)?Math.round(v):null}
async function locateCity(city){
  const u=`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
  const r=await fetch(u);if(!r.ok)throw Error("Location search failed");const j=await r.json();if(!j.results?.length)throw Error("City not found. Try another spelling.");
  const x=j.results[0];return {lat:x.latitude,lon:x.longitude,name:[x.name,x.admin1,x.country].filter(Boolean).join(", ")};
}
async function loadAir(lat,lon,name){
  setText("updatedAt","Fetching current readings…");
  const url=`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=us_aqi,pm2_5,pm10,nitrogen_dioxide,ozone&timezone=auto`;
  const r=await fetch(url);if(!r.ok)throw Error("Air-quality service is temporarily unavailable");const j=await r.json();const c=j.current||{};
  current={city:name,aqi:pmValue(c.us_aqi),pm25:pmValue(c.pm2_5),pm10:pmValue(c.pm10),no2:pmValue(c.nitrogen_dioxide),o3:pmValue(c.ozone)};
  if(current.aqi===null)throw Error("No current air-quality reading was returned for this location.");
  render();setText("updatedAt",`Updated ${new Date(c.time||Date.now()).toLocaleString([], {hour:"2-digit",minute:"2-digit",day:"numeric",month:"short"})} · ${name}`);
}
function render(){
 const a=current.aqi,[label,advice,color]=category(a);setText("aqiValue",a);setText("aqiLabel",label);setText("aqiAdvice",advice);setText("aqiChip",label.toUpperCase());$("aqiChip").style.color=color;$("aqiChip").style.borderColor=color+"66";
 $("scaleFill").style.width=(clamp(a,0,500)/500*100)+"%";$("scaleFill").style.background=color;
 setText("pm25",current.pm25??"—");setText("pm10",current.pm10??"—");setText("no2",current.no2??"—");setText("o3",current.o3??"—");
 setText("pm25Big",current.pm25??"—");setText("pm10Big",current.pm10??"—");setText("no2Big",current.no2??"—");
 $("pm25Bar").style.width=clamp((current.pm25||0)/150*100,2,100)+"%";$("pm10Bar").style.width=clamp((current.pm10||0)/250*100,2,100)+"%";$("no2Bar").style.width=clamp((current.no2||0)/200*100,2,100)+"%";
 const score=a<=50?"A":a<=100?"B":a<=150?"C":a<=200?"D":"E";setText("guardScore",score);
 setText("statusHeadline",`${label} conditions in ${current.city.split(",")[0]}`);setText("statusSub",advice);
 setText("guardTitle",a<=50?"A good day to get moving":a<=100?"Enjoy the day mindfully":"Make protection your priority");setText("guardText",a<=50?"Current readings look favourable. Keep sensible habits and check again if conditions change.":a<=100?"Most people can continue normal activities. If you are sensitive to air pollution, consider reducing long or intense outdoor activity.":"Reduce time and effort outdoors, especially near busy roads. Keep windows closed when outdoor air is poor and follow local advisories.");
 setText("guardFoot","Advice tailored to the latest available reading");
 const plans=a<=50?[
 ["Outdoor routine","Conditions are favourable for outdoor plans. Choose parks or quieter streets away from heavy traffic."],
 ["Indoor air","Ventilate when outdoor air is clean. Keep rooms dust-free and avoid indoor smoke."],
 ["Low-emission choices","Walk, cycle or use public transport for suitable short trips. Combine errands to reduce journeys."]
 ]:a<=100?[
 ["Outdoor routine","Most people can continue usual activities. Sensitive individuals should consider shorter, less intense outdoor sessions."],
 ["Indoor air","Keep windows closed during nearby traffic peaks if outdoor air worsens. Damp-dust surfaces and avoid incense or smoke."],
 ["Low-emission choices","Prefer public transport, carpooling or walking on suitable routes. Avoid unnecessary engine idling."]
 ]:[
 ["Outdoor routine","Reduce prolonged or strenuous outdoor activity. If you must go out, choose routes away from busy roads and follow local advisories."],
 ["Indoor air","Keep doors and windows closed when outdoor air is poor. Use a correctly sized HEPA air cleaner if available; avoid candles, smoking and incense."],
 ["Low-emission choices","Choose remote participation, public transport or shared rides where practical. Avoid idling and combine essential trips."]
 ];
 $("recommendations").innerHTML=plans.map((p,i)=>`<article class="card action-card"><span class="action-icon">${["⌁","⌂","↗"][i]}</span><h3>${p[0]}</h3><p>${p[1]}</p></article>`).join("");
}
async function searchCity(city){if(!city.trim())return toast("Enter a city name first.");try{setText("statusHeadline","Finding your location…");const p=await locateCity(city.trim());await loadAir(p.lat,p.lon,p.name);$("cityInput").value=p.name.split(",")[0];}catch(e){setText("statusHeadline","Could not load this location");setText("statusSub",e.message);setText("updatedAt","Please try again in a moment.");toast(e.message)}}
$("searchBtn").addEventListener("click",()=>searchCity($("cityInput").value));$("cityInput").addEventListener("keydown",e=>{if(e.key==="Enter")searchCity($("cityInput").value)});$("refreshBtn").addEventListener("click",()=>searchCity($("cityInput").value));
$("locateBtn").addEventListener("click",()=>{if(!navigator.geolocation)return toast("Location is not supported by this browser.");navigator.geolocation.getCurrentPosition(async p=>{try{await loadAir(p.coords.latitude,p.coords.longitude,"Your current location");setText("cityInput","Current location")}catch(e){toast(e.message)}},()=>toast("Location permission was not granted."),{timeout:10000})});
function answer(q){const s=q.toLowerCase(),a=current.aqi??100,[label]=category(a);if(/exercise|run|walk|outside|outdoor|play|cricket/.test(s))return a<=50?`The current AQI is ${a} (${label}). Outdoor activity is generally reasonable for most people. Warm up sensibly and check conditions again before a longer session.`:a<=100?`The current AQI is ${a} (${label}). Most people can be active, but anyone unusually sensitive to pollution should reduce prolonged or intense outdoor exertion. Consider a less busy route.`:`The current AQI is ${a} (${label}). It is sensible to reduce prolonged or strenuous outdoor activity. Move exercise indoors if possible and follow local public-health advice.`;
if(/indoor|home|room|house|window|purifier/.test(s))return "To improve indoor air: avoid smoking, incense and unnecessary candles; damp-dust and wet-mop rather than dry sweeping; ventilate when outdoor air is cleaner; and consider a properly sized HEPA air cleaner if available. Keep cooking exhaust working and maintain filters.";
if(/commute|travel|transport|vehicle|drive|emission/.test(s))return "For a lower-emission commute, consider public transport, carpooling, walking or cycling when the route and conditions are suitable. Combine errands, maintain vehicles and avoid engine idling. On poor-air days, choose an indoor or remote alternative where practical.";
if(/pm2|particle|pollut|aqi|meaning|level/.test(s))return `Your latest reported US AQI is ${a} (${label}). PM₂.₅ refers to fine particles; PM₁₀ refers to larger inhalable particles. Current readings: PM₂.₅ ${current.pm25??"unavailable"} µg/m³, PM₁₀ ${current.pm10??"unavailable"} µg/m³. AQI is an indicator, not a medical diagnosis.`;
return `For ${current.city}, the latest displayed US AQI is ${current.aqi??"not available"} (${current.aqi===null?"waiting for data":label}). I can help with outdoor activity, indoor air improvements, pollutant meanings or lower-emission travel. What would you like to know?`}
function addMessage(txt,who){const d=document.createElement("div");d.className="message "+who;const s=document.createElement("span");s.textContent=who==="bot"?"✦":"YOU";const p=document.createElement("p");p.textContent=txt;if(who==="bot")d.append(s,p);else d.append(p);$("chatLog").append(d);$("chatLog").scrollTop=$("chatLog").scrollHeight}
function ask(q){if(!q.trim())return;addMessage(q,"user");addMessage(answer(q),"bot")}
$("chatForm").addEventListener("submit",e=>{e.preventDefault();const q=$("chatInput").value;$("chatInput").value="";ask(q)});document.querySelectorAll(".prompt-chip").forEach(b=>b.addEventListener("click",()=>ask(b.textContent)));
searchCity("Jabalpur");
