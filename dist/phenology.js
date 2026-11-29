// 物候日历：用已有的观察日期，按物种排出"哪几个月在校园里见过"。
// 纯函数部分（bySpecies / summarize）可被测试直接调用，渲染只在 openPhenology 里发生。
const Phenology=(()=>{
  const monthNames=['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月'];
  function monthOf(record){
    if(!record)return 0;
    const raw=String(record.date||'');
    const match=raw.match(/(?:^|\D)(\d{1,2})(?:\D|$)/g);
    if(!match)return 0;
    // 优先解析 ISO/斜杠日期，避免把年份当成月份。
    const parts=raw.match(/(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
    if(parts){const m=Number(parts[2]);return m>=1&&m<=12?m:0}
    const cn=raw.match(/(\d{1,2})月/);
    if(cn){const m=Number(cn[1]);return m>=1&&m<=12?m:0}
    const tail=raw.match(/[-/.](\d{1,2})(?:\D|$)/);
    if(tail){const m=Number(tail[1]);return m>=1&&m<=12?m:0}
    return 0;
  }
  function bySpecies(records){
    const rows=new Map();
    for(const record of records||[]){
      if(!record||!record.latin)continue;
      const key=record.latin;
      let row=rows.get(key);
      if(!row){
        row={latin:key,name:record.name||record.latin,form:record.form||'herb',months:Array(12).fill(0),count:0,spots:new Set()};
        rows.set(key,row);
      }
      row.count++;
      const month=monthOf(record);
      if(month)row.months[month-1]++;
      const spot=record.spot||record.location;
      if(spot)row.spots.add(spot);
    }
    return [...rows.values()].map(row=>({...row,spots:[...row.spots],months:row.months.slice(),active:row.months.some(Boolean)}))
      .sort((a,b)=>b.count-a.count||b.active-a.active||a.name.localeCompare(b.name,'zh'));
  }
  // 二十四节气（公历近似日期）。物候看的是植物，节气给的是农时参照，
  // 两者放在一起，校园里的观察就有了"农大"的时间坐标。
  const solarTerms=[
    {name:'小寒',month:1,day:5,hint:'看常绿树与越冬芽'},
    {name:'大寒',month:1,day:20,hint:'记录冬天还挂着的果实'},
    {name:'立春',month:2,day:4,hint:'留意最早膨大的芽'},
    {name:'雨水',month:2,day:19,hint:'雨后看苔藓与地被'},
    {name:'惊蛰',month:3,day:5,hint:'虫醒，适合找虫媒花'},
    {name:'春分',month:3,day:20,hint:'校园花期开始密集'},
    {name:'清明',month:4,day:4,hint:'一年里最适合拍花的时候'},
    {name:'谷雨',month:4,day:20,hint:'看新叶与花序'},
    {name:'立夏',month:5,day:5,hint:'记录树冠郁闭度'},
    {name:'小满',month:5,day:21,hint:'麦类灌浆，适合记录禾草'},
    {name:'芒种',month:6,day:5,hint:'收麦种豆的农时'},
    {name:'夏至',month:6,day:21,hint:'正午影子最短，记录向阳面'},
    {name:'小暑',month:7,day:7,hint:'看耐旱植物怎么过夏'},
    {name:'大暑',month:7,day:23,hint:'早晚观察，避开正午'},
    {name:'立秋',month:8,day:7,hint:'果实开始着色'},
    {name:'处暑',month:8,day:23,hint:'记录早熟的果实'},
    {name:'白露',month:9,day:7,hint:'叶面露水，适合拍微距'},
    {name:'秋分',month:9,day:23,hint:'秋色开始，记录叶色'},
    {name:'寒露',month:10,day:8,hint:'看叶色变化与落叶'},
    {name:'霜降',month:10,day:23,hint:'记录最后一次花期'},
    {name:'立冬',month:11,day:7,hint:'看宿存果实与冬芽'},
    {name:'小雪',month:11,day:22,hint:'常绿与落叶的对比'},
    {name:'大雪',month:12,day:7,hint:'雪后记录枝条形态'},
    {name:'冬至',month:12,day:22,hint:'一年里白昼最短'}
  ];
  function termFor(date=new Date()){
    const source=date instanceof Date&&!Number.isNaN(date.getTime())?date:new Date();
    const month=source.getMonth()+1,day=source.getDate();
    let current=solarTerms[solarTerms.length-1];
    for(const term of solarTerms){
      if(term.month<month||(term.month===month&&term.day<=day))current=term;
      else break;
    }
    return current;
  }
  function summarize(records,{month=new Date().getMonth()+1}={}){
    const rows=bySpecies(records);
    const seen=new Set();
    for(const record of records||[])if(record&&record.latin)seen.add(record.latin);
    const current=rows.filter(row=>row.months[month-1]>0);
    const nearby=rows.filter(row=>row.months[(month)%12]>0||row.months[(month+10)%12]>0);
    return {rows,species:seen.size,records:(records||[]).length,month,current:current.length,nearby:nearby.length,currentRows:current};
  }
  function openPanel(){
    const records=readGarden();
    const summary=summarize(records);
    const header=monthNames.map(name=>'<span'+(monthNames.indexOf(name)+1===summary.month?' class="phenoNow"':'')+'>'+name+'</span>').join('');
    const term=termFor();
    show('<div class="body phenoPanel"><div class="eyebrow">PHENOLOGY</div><h2>校园物候日历</h2><p>用你手记里的观察日期，排出一株植物在校园里被记录到的月份。记录越多，色调越深。</p><p class="phenoTerm" role="status">当前节气 · '+term.name+'（'+term.month+' 月 '+term.day+' 日前后） · 建议：'+term.hint+'</p><p class="phenoSummary" role="status">共 '+summary.records+' 条记录 · '+summary.species+' 个物种 · 本月有记录的物种 '+summary.current+' 个</p><div class="phenoGrid">'+header+'</div><div id="phenoRows"></div><p class="phenoNote">物候不等于花期，它只反映"被记录到"的月份；同一物种多观察几次，日历会更准。节气日期为公历近似值。</p></div>');
    const rows=$('phenoRows'),months=document.querySelector('.phenoGrid');
    const info=document.createElement('p');info.setAttribute('role','status');info.className='monthReadout';months.after(info);
    for(const [index,label] of Array.from(months.children).entries()){
      const button=document.createElement('button');button.type='button';button.className=label.className;button.textContent=label.textContent;button.setAttribute('aria-pressed','false');label.replaceWith(button);
      button.onclick=()=>{
        const active=button.getAttribute('aria-pressed')==='false';
        for(const item of months.children)item.setAttribute('aria-pressed',String(active&&item===button));
        const found=summary.rows.filter(row=>row.months[index]>0);
        info.textContent=active?monthNames[index]+' · '+found.length+' 个物种有观察记录':'';
        Array.from(rows.children).forEach((line,i)=>{line.hidden=active&&!summary.rows[i]?.months[index]});
      };
    }
    if(!summary.rows.length){
      rows.textContent='还没有带日期的观察记录。种下一株植物后，这里会长出它的季节。';
      return;
    }
    for(const row of summary.rows){
      const line=document.createElement('div');line.className='phenoRow';
      const title=document.createElement('div');title.className='phenoTitle';
      const strong=document.createElement('strong');strong.textContent=row.name;
      const latin=document.createElement('i');latin.textContent=row.latin;
      const count=document.createElement('small');count.textContent=row.count+' 次记录';
      title.append(strong,latin,count);
      const track=document.createElement('div');track.className='phenoTrack';
      const peak=Math.max(1,...row.months);
      for(let index=0;index<12;index++){
        const cell=document.createElement('span');
        cell.className='phenoCell'+(index+1===summary.month?' phenoNow':'');
        const value=row.months[index];
        if(value){
          cell.style.background='rgba(79,122,74,'+(0.25+0.6*value/peak).toFixed(2)+')';
          cell.title=monthNames[index]+' · '+value+' 条记录';
        }
        track.append(cell);
      }
      line.append(title,track);
      rows.append(line);
    }
  }
  return {monthNames,monthOf,bySpecies,summarize,solarTerms,termFor,openPanel};
})();
globalThis.Phenology=Phenology;
globalThis.openPhenology=()=>Phenology.openPanel();
