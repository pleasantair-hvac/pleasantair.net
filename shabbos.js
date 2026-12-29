(function(){
  // Spring Valley NY (41.1131 N, 74.0437 W) automatic Shabbos schedule (Fri 45m before sunset -> Sat 60m after sunset)
  function nyParts(ms){
    var fmt = new Intl.DateTimeFormat("en-US",{
      timeZone:"America/New_York",year:"numeric",month:"2-digit",day:"2-digit",
      weekday:"short",hour:"2-digit",minute:"2-digit",hour12:false
    });
    var obj = {};
    fmt.formatToParts(new Date(ms)).forEach(function(p){ obj[p.type]=p.value; });
    return {
      year:Number(obj.year),month:Number(obj.month),day:Number(obj.day),
      weekday:obj.weekday,hour:Number(obj.hour==="24"?0:obj.hour),minute:Number(obj.minute)
    };
  }
  function sunsetUtcMs(year,month,day){
    var lat=41.1131*Math.PI/180, lon=-74.0437;
    var n1=Math.floor(275*month/9), n2=Math.floor((month+9)/12);
    var n3=1+Math.floor((year-4*Math.floor(year/4)+2)/3);
    var N=n1-(n2*n3)+day-30, lngHour=lon/15, t=N+((18-lngHour)/24);
    var M=(0.9856*t)-3.289;
    var L=M+(1.916*Math.sin(M*Math.PI/180))+(0.020*Math.sin(2*M*Math.PI/180))+282.634;
    L=((L%360)+360)%360;
    var RA=(180/Math.PI)*Math.atan(0.91764*Math.tan(L*Math.PI/180));
    RA=((RA%360)+360)%360;
    RA=(RA+(Math.floor(L/90)*90-Math.floor(RA/90)*90))/15;
    var sinDec=0.39782*Math.sin(L*Math.PI/180), cosDec=Math.cos(Math.asin(sinDec));
    var cosH=(Math.cos(90.833*Math.PI/180)-(sinDec*Math.sin(lat)))/(cosDec*Math.cos(lat));
    if(cosH<-1||cosH>1) return Date.UTC(year,month-1,day,22,0);
    var H=(180/Math.PI)*Math.acos(cosH)/15;
    var T=H+RA-(0.06571*t)-6.622;
    var UT=((T-lngHour)%24+24)%24;
    return Date.UTC(year,month-1,day,0,0)+Math.round(UT*3600000);
  }
  function shabbosStatus(){
    var nowMs=Date.now(), p=nyParts(nowMs);
    var force = /[?&]shabbos=1(?:&|$)/.test(location.search);
    if(force){
      // Compute upcoming Saturday sunset + 60m for display
      var wMap={Sun:6,Mon:5,Tue:4,Wed:3,Thu:2,Fri:1,Sat:0}; var satSun = sunsetUtcMs(p.year, p.month, p.day + (wMap[p.weekday]||0)) + 60*60000;
      return { closed:true, reopensAtMs: satSun };
    }
    if(p.weekday==="Fri"){
      var startMs = sunsetUtcMs(p.year,p.month,p.day) - 45*60000;
      if(nowMs >= startMs){
        return { closed:true, reopensAtMs: sunsetUtcMs(p.year,p.month,p.day+1)+60*60000 };
      }
    } else if(p.weekday==="Sat"){
      var endMs = sunsetUtcMs(p.year,p.month,p.day) + 60*60000;
      if(nowMs < endMs){
        return { closed:true, reopensAtMs: endMs };
      }
    }
    return { closed:false, reopensAtMs:null };
  }
  var st = shabbosStatus();
  window.__PA_SHABBOS = st.closed;
  if(!st.closed) return;

  document.documentElement.classList.add("shabbos-closed");
  function mount(){
    var reopenStr = "Saturday night after Shabbos";
    try {
      reopenStr = new Intl.DateTimeFormat("en-US",{
        timeZone:"America/New_York",weekday:"long",hour:"numeric",minute:"2-digit"
      }).format(new Date(st.reopensAtMs)) + " ET";
    } catch(e){}
    var el = document.createElement("div");
    el.id = "pa-shabbos-screen";
    el.setAttribute("role","main");
    el.innerHTML =
      '<div class="pa-shabbos-card">' +
      '<img src="img/logo.webp" alt="Pleasant Air HVAC Inc." width="240" style="height:auto;max-width:100%;margin-bottom:18px">' +
      '<div class="pa-shabbos-badge">Closed for Shabbos</div>' +
      '<h1>Good Shabbos &amp; Shabbat Shalom</h1>' +
      '<p>In observance of Shabbos, our website, phone service, and online chat are closed from Friday afternoon before candle lighting through Saturday night.</p>' +
      '<p class="pa-shabbos-reopen"><strong>Reopens:</strong> ' + reopenStr + '</p>' +
      '<p class="pa-shabbos-hours">Regular Office Hours: Mon&ndash;Thu 8:30 AM &ndash; 6:30 PM &middot; Fri 8:30 AM &ndash; 12:00 PM &middot; Closed Shabbos &amp; Sunday</p>' +
      '<p class="pa-shabbos-foot">Pleasant Air HVAC Inc. &bull; Spring Valley, NY</p>' +
      '</div>';
    document.body.innerHTML = "";
    document.body.appendChild(el);
  }
  if(document.body) mount(); else document.addEventListener("DOMContentLoaded", mount);
})();
