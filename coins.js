// Original, simplified illustrations. Coordinates are in a 240 × 240 design square.
// Each SVG gets a private ID prefix, even when several copies share the page.
const Mint = (() => {
  'use strict';
  const coins = [
    // code, value, currency, rim, core, rim treatment, side shown in collection, heads and tails captions
    ['CNY','1 Yuan','Chinese yuan','S',null,'plain',0,'1 yuan & bank name','Chrysanthemum'],
    ['USD','1 Dollar','US dollar','G',null,'plain',0,'Sacagawea and child','Soaring eagle'],
    ['EUR','2 Euros','Euro','S','G','reed',1,'German eagle','Europe and value'],
    ['JPY','500 Yen','Japanese yen','B','S','reed',1,'Paulownia','Bamboo and value'],
    ['GBP','2 Pounds','British pound','G','S','reed',0,'Elizabeth II','Technology'],
    ['CHF','5 Francs','Swiss franc','S',null,'plain',1,'Alpine herdsman','Swiss shield'],
    ['AUD','2 Dollars','Australian dollar','G',null,'split',1,'Elizabeth II','Elder and Southern Cross'],
    ['CAD','2 Dollars','Canadian dollar','S','G','split',1,'Elizabeth II','Polar bear'],
    ['HKD','10 Dollars','Hong Kong dollar','S','G','split',1,'Bauhinia flower','10 dollars'],
    ['SGD','1 Dollar','Singapore dollar','G','S','reed',1,'National arms','Merlion'],
    ['INR','20 Rupees','Indian rupee','S','G','plain',1,'Lion capital','Grain and value'],
    ['KRW','500 Won','South Korean won','S',null,'reed',0,'Flying crane','500 won'],
    ['SEK','10 Kronor','Swedish krona','G',null,'split',1,'Carl XVI Gustaf','Crowns and value'],
    ['MXN','20 Pesos','Mexican peso','G','S','split',1,'National arms','Veracruz harbour'],
    ['NZD','2 Dollars','New Zealand dollar','G',null,'split',1,'Elizabeth II','Kōtuku'],
    ['NOK','20 Kroner','Norwegian krone','G',null,'plain',1,'Harald V','Viking ship'],
    ['TWD','50 Dollars','New Taiwan dollar','G',null,'reed',1,'Sun Yat-sen','50 and tactile marks'],
    ['BRL','1 Real','Brazilian real','G','S','split',1,'Effigy of the Republic','Southern Cross'],
    ['ZAR','5 Rand','South African rand','S','G','reed',1,'National arms','Southern right whale'],
    ['PLN','5 Złotych','Polish złoty','S','G','split',1,'Crowned eagle','Oak leaves and value']
  ].map(([code,value,name,rim,core,edge,preview,...captions]) => ({
    code,value,name,rim,core,edge,preview,captions, polygon: ['INR','MXN'].includes(code)
  }));

  const many = (count,fn) => Array.from({length:count},(_,i)=>fn(i)).join('');
  const round = x => +x.toFixed(2);
  const ring = (count,fn,start=0,span=360) =>
    many(count,i=>'<g transform="rotate('+round(start+span*i/count)+' 120 120)">'+fn(i)+'</g>');
  const path = d => '<path d="'+d+'"/>';
  const line = (d,w=1.45) => '<path fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" opacity=".76" stroke-width="'+w+'" d="'+d+'"/>';
  const disc = (x,y,r) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'"/>';
  const group = (x,y,k,art,a=0) => '<g transform="translate('+x+' '+y+') rotate('+a+') scale('+k+') translate(-120 -120)">'+art+'</g>';
  const mark = (x,y,k=1) => group(x,y,k,path('M120 109 123 117 131 117 125 122 127 130 120 125 113 130 115 122 109 117 117 117Z'));
  const text = (s,x,y,size,w=0,font='') => '<text x="'+x+'" y="'+y+'" font-size="'+size+'"'+
    (w?' textLength="'+w+'" lengthAdjust="spacingAndGlyphs"':'')+(font?' font-family="'+font+'"':'')+'>'+s+'</text>';
  const border = (x,y,r,w=1) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" stroke-width="'+w+'" fill="none" stroke="currentColor"/>';
  const polygon = (r,count) => 'M'+many(count,i=>{
    const a=(i+.5)*2*Math.PI/count;
    return round(120+Math.sin(a)*r)+' '+round(120-Math.cos(a)*r)+' ';
  })+'Z';
  const beads=(r=107,n=92)=>ring(n,()=>disc(120,120-r,1.35));
  const leaf=path('M120 120Q100 93 124 68Q139 97 120 120Z')+line('M120 120L123 77M121 108L114 96M121 102L129 89',1);
  const petals=(n,k,d)=>ring(n,()=>group(120,120-d,k,leaf));
  function garland(k=1){
    const l=line('M133 207 Q26 198 43 88',2.5)+many(9,i=>{
      const a=(i+1)*.138;
      return group(round(120-80*Math.sin(a)),round(120+83*Math.cos(a)),.53,leaf,-130+57*a)+
        group(round(120-81*Math.sin(a)),round(120+81*Math.cos(a)),.54,leaf,-59+57*a);
    });
    return group(120,120,k,l+'<g transform="translate(240 0) scale(-1 1)">'+l+'</g>');
  }
  const crown=path('M87 129 L78 104 Q94 124 103 102 Q111 118 120 98 Q128 118 137 102 Q146 124 162 104 L153 129V138H87Z')+
    line('M87 129H153M88 134H152',2)+many(5,i=>disc(78+i*21,i===2?96:102,3));
  // Hand-drawn profile silhouettes with separate incised hair, clothing and features.
  function portrait(type){
    const queen=['queen','canada'].includes(type), hood=type==='hood', lady=type==='lady', harald=type==='harald';
    const hair = queen ?
      path('M67 138Q53 124 61 112Q47 98 63 87Q52 77 65 69Q77 52 107 55L150 74L156 87Q131 90 114 108L103 139Q98 156 82 141Z')+
      line('M71 119Q54 107 79 97T100 76M76 129Q61 116 88 104T116 80M99 92Q73 92 70 80M68 106Q50 94 73 84M111 98Q116 81 147 82M94 142Q70 138 89 122T100 105',2.3)+
      (type==='canada'?
        path('M66 75Q53 64 68 56Q70 43 84 46Q98 32 114 42Q134 34 141 49Q164 51 155 74Q111 58 87 81Z')+
        many(6,i=>line('M'+(66+i*13)+' '+(61-Math.sin(i*.6)*12)+'q13 -6 9 7t8 8M'+(65+i*7)+' 92q-12 -10 2 -14',1.8)):
        group(113,61,1.05,crown,13)+many(8,i=>disc(78+9*i,68+i*1.9,2.4))) :
      hood ? path('M57 185Q45 88 69 59Q113 22 158 64L161 83Q118 53 97 120L94 162L66 191Z')+
      line('M62 157Q57 60 114 55L145 61M68 164Q78 67 120 66M69 190Q133 188 151 158',4):
      lady ? path('M55 187Q66 154 55 112Q41 46 115 45L146 53L156 81Q120 62 109 122L93 172Z')+
      many(7,i=>line('M'+(57+i*6)+' 163q-13 -64 11 -87q18 -26 56 -18',1.5)):
      harald ? path('M66 91Q68 68 86 64L90 103L78 130Z')+line('M67 98Q62 70 99 64M74 91L82 75'):
      path('M76 139Q44 97 68 64Q69 52 84 53Q92 37 116 46Q140 40 153 56L156 76Q121 64 110 88L107 110L87 96Z')+
      many(6,i=>line('M'+(74+i*5)+' '+(100-i*3)+'q-8 -32 22 -42q18 -7 30 2'));
    const face=path('M37 191L65 174Q91 157 76 126Q57 96 72 69C81 44 125 40 144 57Q159 69 156 93L159 99L156 105L170 124Q173 130 160 131L161 137L157 141L161 145L157 150Q158 166 145 166L128 165Q120 175 145 197L118 208Z')+
      hair+line('M140 93Q150 89 157 95M138 101L151 102L148 106L141 104M151 128Q154 124 161 128M144 141L158 141M143 145L155 148M131 122Q145 127 144 135M105 133Q120 153 135 155M128 165L111 158M136 118Q133 121 126 122M111 139L121 144M129 116Q138 112 144 109M135 87L146 85M144 151L151 152M89 161L113 185M62 180L104 197',1.9)+
      path('M104 103Q87 91 90 113Q90 129 101 129Q110 121 104 103Z')+line('M100 110Q89 101 96 117L100 120',2)+
      (queen ? disc(100,130,5)+many(10,i=>disc(89+i*5.2,172+Math.sin(i/4)*14,2.5)) : line('M83 160L116 188L128 173M119 186L122 201M120 185L112 201',3));
    return queen||harald ? face : '<g transform="translate(240 0) scale(-1 1)">'+face+'</g>';
  }
  function eagle(polish=false){
    const wing=path('M120 100L96 95Q80 77 56 71L45 62L44 88Q49 114 76 127L98 129L115 124Z')+
      many(6,i=>path('M'+(44+i*9)+' '+(83+i*5)+'q2 32 -9 59q19 -8 19 -41l-4 -14Z'))+
      line('M104 114Q55 105 49 72M105 125Q71 119 56 100M101 134L87 165L78 174M86 165L70 163M86 165L90 174',3);
    return wing+'<g transform="translate(240 0) scale(-1 1)">'+wing+'</g>'+
      path('M103 96Q117 83 105 70L87 69Q88 55 104 57Q113 51 128 56L143 51L136 66L141 90L134 114Q143 143 127 150L147 180L128 174L120 190L111 174L94 180L113 150Q97 138 103 96Z')+
      line('M96 61L108 64L115 60M101 76L112 77M117 84L128 76M115 151L124 151M120 154V180M102 108Q115 121 136 110',2)+
      (polish?group(119,44,.45,crown):'');
  }
  function crane(heron){
    const wing=path('M119 135Q100 91 56 62L87 70L69 56L103 72L88 53Q140 71 153 124Z')+
      many(5,i=>line('M'+(81+i*9)+' '+(73-i*2)+'q35 27 41 57',2));
    return (heron?group(138,122,.83,wing,17):wing)+
      path('M70 132Q98 142 124 122Q142 112 162 139L173 152L149 149Q122 161 93 145L68 140Z')+
      (heron?path('M75 141C27 135 116 85 82 83L44 91L73 74Q106 66 103 89Q96 107 77 119L113 130Z')+
        line('M71 137Q56 128 79 106M73 84L55 88',2)+disc(82,81,2):
        path('M81 140L49 113L19 94L50 101Q58 98 65 110L104 135Z')+line('M31 100L50 107M52 105L57 108',2))+
      path('M100 135Q142 121 181 89L174 100L200 82L193 96L214 87Q186 140 132 145Z')+
      many(5,i=>line('M128 '+(139+i)+'Q161 '+(121+i*4)+' '+(177+i*5)+' '+(100+i*2),1.4))+
      line('M146 147L207 166M151 145L210 160M191 159L203 168',2.7);
  }
  const shield=path('M62 59H178V118Q179 166 120 189Q61 167 62 118Z');
  const flower=ring(5,()=>path('M120 121C116 78 67 69 91 45Q103 32 119 44Q143 29 153 49C166 74 123 70 120 121Z')+
    line('M120 117L119 57M121 98L139 58M117 100L101 62M116 89L111 56M125 83L128 58',1.6));
  const grain=path('M115 200Q82 142 90 50Q88 159 120 200Z')+many(8,i=>group(91+i*.5,78+i*11,.46,leaf,i%2?28:-28));
  function chrysanthemum(){
    const petal=path('M120 122C101 109 104 68 109 50Q111 39 117 44Q129 29 130 58Q134 89 120 122Z')+
      line('M120 116Q112 75 116 48M121 110Q126 78 122 57',1.1);
    const bloom=[13,12,10,9,7].map((m,j)=>ring(m,i=>group(120,120,(1-j*.16)*(1+.105*Math.sin(i*14)),petal,7*j+Math.sin(i)*5))).join('');
    const foliage=path('M50 171Q31 159 32 136L45 141L42 116L55 126L63 116Q64 132 77 140L86 132L89 156L104 151L106 175L131 183L152 161L165 166L194 131L190 147L212 139Q206 163 194 166L197 177L164 188L174 201L155 199L146 215L128 202L118 221L102 201L79 205L82 193L60 196L62 183Z')+
      line('M55 159L59 145M64 161L45 149M95 186L82 195M95 186L90 200M102 188L100 197M155 182L170 172M164 184L181 178M128 196L134 205M54 170L75 175M60 141Q74 173 115 190L170 181L199 153M114 193L100 217M132 166L118 209M90 179L67 178M74 166L72 155M144 185L159 196M170 179L190 166',2.1);
    return foliage+group(121,120,.9,bloom)+group(121,120,.26,petals(12,1,4))+disc(121,120,3);
  }

  let serial=0;
  function illustration(code,side,id,defs){
    let i=0;
    function arc(str,size=14,bottom=false,length=230,radius=bottom?102:90){
      const key=id+'arc'+i++;
      const c=bottom?0:1;
      defs.push('<path id="'+key+'" d="M'+(120-radius)+' 120a'+radius+' '+radius+' 0 0 '+c+' '+(radius*2)+' 0"/>');
      return '<text font-size="'+size+'" textLength="'+length+'" lengthAdjust="spacingAndGlyphs"><textPath href="#'+key+'" startOffset="50%">'+str+'</textPath></text>';
    }
    const top=(s,w=222,h=14)=>arc(s,h,false,w);
    const base=(s,w=144,h=15)=>arc(s,h,true,w);
    const year=(y='2023',x=120,v=198,h=15)=>text(y,x,v,h,h*2.65);
    const value=(s,size=90,x=120,y=151,w=130)=>text(s,x,y,size,w);
    const elizabeth=(country)=>top('ELIZABETH II  •  '+country,265,14)+group(120,120,.9,portrait('queen'))+year('2018',120,215);
    switch(code+side){
      case 'CNY0':
        return arc('中国人民银行',22,false,193,82)+
          path('M71 92Q91 85 101 70H124V177H93V99L70 107Z')+
          line('M97 105V172H120V75M99 101V170M101 105V138M103 107V136M105 109V134M107 111V132M109 110V130M111 108V128M113 106V126M115 104V124M101 154L115 138M101 160L115 144M101 166L115 150M102 147L114 133',.85)+
          text('元',157,167,41,41)+text('YI YUAN',160,122,11.6,58)+year('2019',120,207,21);
      case 'CNY1': return top('ZHONGGUO RENMIN YINHANG',260,13.5)+chrysanthemum();
      case 'USD0': return top('LIBERTY',159,18)+
        path('M61 194Q63 160 87 149Q53 90 93 60Q140 22 171 72Q181 89 161 126L183 184Q150 205 113 221Z')+
        path('M99 83Q128 84 145 64L155 84Q168 124 132 140L123 149L98 147L77 169L61 154L85 121Z')+
        line('M104 93L120 92M126 92L142 88M103 98L116 99M129 96L139 94M124 96L118 113L126 114M114 122L133 119L125 125L114 122M113 134L126 139M146 110L158 95L153 113M74 166Q110 157 149 126M81 184L145 142M93 195L170 139M120 202L177 148',2)+
        many(5,i=>line('M'+(81+6*i)+' 118Q'+(59+9*i)+' '+(51+7*i)+' 142 58Q175 69 '+(169-3*i)+' 121',1.45))+
        line('M101 101Q110 106 116 101M128 99Q134 102 139 97M106 95L111 98M130 96L134 95M109 112L106 120M102 122L107 129M99 84Q113 86 141 72M144 123L170 111M145 129L173 117M84 179L99 187M97 173L104 192M108 165L116 196M120 161L129 197M133 157L144 188M145 150L159 178',1.3)+
        disc(66,137,24)+line('M45 136Q58 119 80 126M51 138L59 140M65 138L70 139M55 150L67 149M44 157Q61 169 84 157',2)+
        text('IN GOD',48,94,9,38)+text('WE TRUST',45,105,9,45)+text('2000',185,167,14,38);
      case 'USD1': return top('UNITED STATES OF AMERICA',258,15)+base('ONE DOLLAR',154,17)+
        ring(17,()=>mark(120,44,.45),-113,242)+text('E PLURIBUS UNUM',119,85,8,89)+
        path('M52 119Q60 102 76 112L106 111L155 80L191 72L174 84L202 75L181 96L203 92L167 125L143 133L178 152L162 169L122 150L106 137Q80 151 44 138L30 122L72 128L89 119L64 115Z')+
        many(6,i=>line('M108 '+(111+i*4)+'Q148 '+(106+i*6)+' '+(171+i*4)+' '+(81+i*4),2))+line('M46 131L84 135L115 120M130 134L159 158M133 131L167 155M61 111L65 111',2);
      case 'EUR0': return ring(12,()=>mark(120,25,.87))+group(120,118,.86,eagle())+year('2022',120,187,11);
      case 'EUR1': return many(6,i=>line('M'+(142+i*10)+' 43v154',.85)+mark(142+i*10,34+(i-2.5)**2*3,.42)+mark(142+i*10,204-(i-2.5)**2*3,.42))+
        path('M109 173L126 151L140 150L139 133L128 118L140 109L147 94L155 91L147 79L160 60L174 48L180 57L168 88L184 93L201 81L204 99L215 113L208 134L190 137L201 148L175 152L186 174L176 171L159 150L148 149L139 172L122 178ZM119 113L111 96L116 84L126 101Z')+
        value('2',160,79,175,99)+text('EURO',169,141,32,93);
      case 'JPY0': return top('日本国',106,19)+base('五百円',107,20)+
        many(3,i=>group(120,142,1.22,path('M120 131Q81 107 87 79L99 87L103 78L120 57L137 79L143 87L153 80Q155 106 120 131Z')+line('M120 129V67M120 107L99 88M120 109L144 87M120 121L100 105M120 120L140 105',1.6),(i-1)*58))+
        many(3,i=>{const x=78+i*42,y=i===1?48:62;return line('M'+x+' '+y+'v50',2.7)+many(4,k=>disc(x-7,y+9*k,4.8)+disc(x+7,y+9*k,4.8))+disc(x,y-6,5);});
      case 'JPY1': return group(120,81,.74,leaf,61)+group(120,81,.81,leaf,-56)+group(120,78,.55,leaf)+
        group(120,163,.67,leaf,104)+group(120,163,.67,leaf,-104)+value('500',92,120,150,187)+base('令和六年',120,17);
      case 'GBP0': return top('ELIZABETH • II • DEI • GRA',257,13)+base('REG • FID • DEF',166,14)+group(120,120,.9,portrait('queen'));
      case 'GBP1': return top('TWO POUNDS',172,18)+base('2015',57,16)+
        [16,25,34,48,69,74,81].map(v=>border(120,120,v,2)).join('')+
        ring(18,()=>path('M114 85V79H117V74H124V79H127V85Z')+disc(120,60,4))+
        ring(8,()=>line('M104 55Q114 91 137 56M106 47L123 42L129 46',2))+
        ring(5,()=>line('M120 120Q88 90 114 71',2))+disc(120,120,7);
      case 'CHF0': return top('CONFOEDERATIO HELVETICA',276,14)+group(120,123,.9,portrait('hood'));
      case 'CHF1': return text('5 FR.',120,61,31,91)+group(120,119,.83,shield+path('M107 76H133V108H166V134H133V166H107V134H74V108H107Z'))+garland(1.05)+group(36,94,.28,petals(7,1,2))+group(204,94,.28,petals(7,1,2))+year('2021',120,189);
      case 'AUD0': return elizabeth('AUSTRALIA');
      case 'AUD1': return value('2',74,68,114,41)+text('DOLLARS',69,133,14,65)+
        [[89,43],[121,58],[107,101],[72,167],[47,89]].map(([x,y])=>mark(x,y,.55)).join('')+
        path('M103 206L130 170Q109 168 104 149L116 142L110 132L115 126L104 121L121 102Q119 71 141 62L160 53Q211 60 206 110L193 147L203 180L173 206L148 214Z')+
        line('M128 98L152 94L137 103L125 102M131 103L136 102M126 89L143 87M127 83L144 82M130 111L141 106M148 132L157 140M152 119L164 138M170 116L165 137M176 132L173 141M115 118L127 117M116 126L133 129M121 137L137 135M154 97L147 114L153 123M180 104Q196 89 185 121L173 126M105 205L156 181L191 165M142 208L162 184',2)+
        many(7,i=>line('M'+(136+i*9)+' 68q-11 7 -10 18M'+(113+i*8)+' 148q-6 18 0 28',2));
      case 'CAD0': return top('ELIZABETH II',171,17)+base('D • G • REGINA    2014',200,14)+group(120,120,.9,portrait('canada'));
      case 'CAD1': return top('CANADA',131,20)+base('2 DOLLARS',161,20)+
        path('M35 155L92 149L114 153L177 147L208 155L163 161L131 158L86 166Z')+
        path('M47 98Q65 66 117 83L140 89L159 92L173 87L183 94L193 99L209 116L206 123L187 120L171 114L148 121L152 142L165 147L162 152H139L121 118L108 122L102 145L110 150L91 152L82 127L68 143L76 153L54 153L46 131L50 119L42 114Z')+
        line('M68 143L83 116L76 100M82 127L93 113L93 134M102 122L113 116L121 118M147 120L135 108M169 99Q167 89 176 94M185 102L190 104M200 115L207 117M57 100Q72 79 113 89M75 170L133 167L166 171',2);
      case 'HKD0': return text('香',31,119,21)+text('港',209,119,21)+base('HONG KONG',143,17)+group(120,117,.82,flower)+
        many(6,i=>line('M117 143Q116 128 '+(101+7*i)+' '+(90+i%2*10),1.2)+disc(101+7*i,90+i%2*10,2.3));
      case 'HKD1': return top('拾圓',76,23)+base('TEN DOLLARS',183,17)+value('10',95,118,140,116)+year('2017',120,170,18);
      case 'SGD0': return top('SINGAPURA     新加坡',205,14)+base('SINGAPORE    சிங்கப்பூர்',213,13)+group(120,112,.55,shield+
        path('M102 75Q69 122 117 141Q71 144 80 96Z')+ring(5,()=>mark(120,96,.59)))+
        many(2,i=>'<g transform="'+(i?'translate(240 0) scale(-1 1)':'')+'">'+
          path('M69 153L58 154L60 126L71 100L56 79L65 67L81 78L77 87L91 92L87 98L72 94L86 111L80 116L73 109L81 138L92 151L81 153L69 142Z')+
          line('M68 130Q46 124 52 106T47 96M73 77L75 78',2)+'</g>')+line('M66 158Q120 177 174 158',4)+year('2016',120,186,13);
      case 'SGD1': return '<path d="'+polygon(108,8)+'" fill="none" stroke="currentColor" stroke-width="2"/>'+
        value('1',99,74,142,48)+text('DOLLAR',78,164,14,75)+group(106,136,.23,flower)+
        path('M122 188Q169 155 134 122L134 103L112 101L106 93L129 95L124 83L102 87L101 77L123 58L153 45Q198 63 169 101L164 116Q202 144 172 186Z')+
        line('M118 71L129 72L134 66M115 76L124 78M125 91L140 85M141 60L159 70L149 102M144 102L156 107M142 112L157 117M149 131L171 120M143 125L163 115',2.2)+
        many(5,i=>line('M143 '+(133+i*8)+'q7 10 14 0q7 10 14 0q7 10 14 0',1.55))+line('M88 185Q130 201 182 183',3);
      case 'INR0': return text('भारत',41,124,15,36)+text('INDIA',197,124,15,39)+
        many(3,i=>group(83+i*37,i===1?96:102,i===1?.77:.65,
          path('M90 163Q98 128 84 112Q72 67 100 70L109 59L126 63L141 57L150 76Q169 87 147 121L151 163Z')+
          line('M101 86L114 89M125 89L139 86M111 99L128 99L119 107L111 99M105 112L120 109L135 112M113 118L126 118M104 137L104 161M135 136L135 161M99 75L88 87L95 94M110 74L103 80M130 75L138 81M139 76L147 85L144 92M91 99L95 112M145 99L140 111M101 117L107 130M138 117L132 130M113 124L119 132L126 124',3),15*(i-1)))+
        path('M72 135H168V156H72Z')+group(120,146,.45,border(120,120,22,4)+ring(12,()=>line('M120 120V98',1.5)))+
        line('M75 160H165M88 166H152',3)+text('सत्यमेव जयते',120,184,13,75);
      case 'INR1': return group(71,121,.84,grain,-12)+group(63,120,.68,grain,-19)+text('₹',131,78,33,25)+
        value('20',66,132,137,85)+text('बीस रुपये',130,158,13,60)+text('TWENTY RUPEES',125,175,12,98)+year('2020',120,202);
      case 'KRW0': return group(120,114,1.01,crane(false),-14)+text('오',56,163,19)+text('백',90,193,19)+text('원',134,206,19);
      case 'KRW1': return beads(104,106)+year('2020',120,70,21)+value('500',79,120,146,160)+arc('한국은행',19,true,105,94);
      case 'SEK0': return top('CARL XVI GUSTAF • SVERIGES KONUNG',280,13)+portrait('carl')+year('2014',120,215);
      case 'SEK1': return group(77,95,.8,crown)+group(162,95,.8,crown)+group(120,155,.8,crown)+
        value('10',110,120,153,107)+text('FÖR SVERIGE • I TIDEN',120,186,10,134)+text('KRONOR',120,205,14,86);
      case 'MXN0': return top('ESTADOS UNIDOS MEXICANOS',259,14)+garland(.98)+
        path('M124 85L95 66L74 74L99 78L105 100L93 120L115 141L165 151L146 122L167 135L181 156L185 137L199 149Q172 58 125 58Z')+
        many(6,i=>line('M129 '+(63+6*i)+'Q170 '+(76+8*i)+' '+(182-4*i)+' '+(125+2*i),2.3))+
        line('M83 72Q60 58 77 94Q101 107 68 124Q57 132 70 114M94 72L99 72M112 135L98 154L77 148M128 139L119 162L107 164M83 165H139L160 153',4);
      case 'MXN1': return top('500 AÑOS DE LA FUNDACIÓN DE LA CIUDAD Y PUERTO DE VERACRUZ',286,9)+
        path('M44 128L125 123L110 141L57 139ZM66 119Q53 91 67 80L88 78Q76 95 88 118ZM95 113Q113 98 95 61L116 86L126 109ZM94 63L70 58L93 52Z')+
        line('M93 53V127M53 118L93 63M41 144Q90 135 132 149M64 152H111M123 85V144H193V93H123M123 113H193M143 93V75L152 65L161 75V93M139 81H165',2.7)+
        many(5,i=>line('M'+(126+i*13)+' 141v-13q5 -10 10 0v13m-9 -34v-7',2.4))+
        text('1519–2019',76,170,10,47)+text('$20',128,202,38,84);
      case 'NZD0': return elizabeth('NEW ZEALAND');
      case 'NZD1': return value('2',57,104,72,38)+group(120,137,1.01,crane(true),-11)+text('DOLLARS',120,199,15,92);
      case 'NOK0': return group(126,98,.91,portrait('harald'))+base('HARALD V • ALT FOR NORGE',262,15);
      case 'NOK1': return value('20',55,71,104,73)+text('KR',72,129,23,37)+
        path('M51 150Q144 173 153 92C114 96 105 53 137 46C176 35 202 69 185 122Q172 177 110 183L76 180Z')+
        many(4,i=>line('M'+(62+i*7)+' '+(157+i*6)+'Q'+(152+i*5)+' '+(169+i*4)+' '+(157+i*7)+' 91',2))+
        line('M156 78Q128 91 126 68C126 49 157 48 161 68Q165 83 142 75L143 65L153 67M69 183Q79 174 98 184T127 184T161 184',3)+year('2019',120,211,13);
      case 'TWD0': return top('中華民國一百一十二年',255,17)+
        path('M44 181L94 156L92 132Q66 113 71 92Q75 86 81 95Q79 35 121 45Q161 39 161 95Q177 78 170 110L154 133L152 155L195 181L166 196L74 196Z')+
        line('M83 100L93 130L113 149L129 148L155 126L160 94M92 93L111 94M129 94L148 93M94 100L110 100M131 100L146 100M119 101L111 118L127 117M107 133H133M94 153L119 172L151 153M119 172V195M78 165L99 189M158 165L146 192',2)+
        path('M98 131L118 121L139 131L118 128Z')+year('2023',120,214);
      case 'TWD1': return top('伍拾圓',128,23)+border(120,124,58,3)+
        many(27,i=>{let x=i*4-52,y=round(Math.sqrt(55*55-x*x));return line('M'+(120+x)+' '+(124-y)+'v'+2*y,.65)})+
        value('50',61,121,145,92)+ring(8,()=>path('M117 22 120 47 123 22Z'),154,59)+disc(33,120,5)+disc(207,120,5);
      case 'BRL0': return ring(25,()=>line('M112 20L121 34L132 20',3),-137,214)+
        group(117,119,1.01,portrait('lady'))+base('BRASIL',112,21);
      case 'BRL1': return ring(23,()=>line('M111 15L121 35L129 15M113 13L121 23L127 13',2),-81,221)+
        value('1',120,94,144,70)+text('REAL',120,171,27,79)+year('2022',120,192)+
        line('M125 91Q165 93 194 122M125 99Q164 101 188 128',4)+
        [[156,62],[138,109],[177,125],[154,142],[156,122]].map(([x,y])=>mark(x,y,.57)).join('');
      case 'ZAR0': return top('AFRIKA TSHIPEMBE • ININGIZIMU AFRIKA',269,11)+base('UMZANTSI AFRIKA',167,14)+
        group(120,69,.36,ring(16,()=>path('M117 85L120 62L123 85Z'))+disc(120,120,33))+
        path('M120 99L111 91Q111 86 104 86Q110 78 123 82L130 90L157 79L180 64Q179 104 133 111L124 119H112L99 109Q65 105 57 64L86 87Z')+
        many(4,i=>line('M74 '+(84+4*i)+'L112 '+(100+3*i)+'M128 '+(100+3*i)+'L166 '+(84+4*i),1.5))+
        group(120,147,.4,shield)+garland(.71)+line('M73 111L161 166M167 111L79 166M110 138L118 128L125 138L131 124M105 149L116 138M126 136L131 149M79 170Q118 197 161 170',2)+year('2023',120,198,13);
      case 'ZAR1': return value('5',54,89,86,36)+text('RAND',134,82,16,49)+many(5,i=>group(80+i*19,192+6*Math.sin(i),.36,path('M88 120Q115 96 138 117L151 108V132L138 123Q115 144 88 120Z')))+
        path('M34 151Q37 110 87 107Q117 100 153 122Q173 128 178 101L164 84L159 65Q174 70 185 86L210 76L201 96L190 103Q189 154 143 157Q86 187 34 151Z')+
        line('M36 147Q73 111 105 136M41 151Q85 127 102 149M58 154Q92 141 107 151M83 124L87 123M55 129L58 124M41 140L48 131M186 97L184 89',2.5)+
        path('M119 143L157 172Q146 183 113 156Z')+line('M61 171Q74 165 95 172T144 177',2);
      case 'PLN0': return top('RZECZPOSPOLITA POLSKA',264,14)+group(120,119,.88,eagle(true))+year('2021',120,215);
      case 'PLN1': return value('5',97,120,139,61)+text('ZŁOTYCH',120,159,16,88)+
        ring(8,()=>group(120,47,.77,path('M120 120Q91 110 106 98Q94 85 112 83Q120 51 128 83Q146 85 134 98Q149 110 120 120Z')+
          line('M120 122V82M120 109L109 101M120 98L132 91',1.7),42),0,360);
    }
  }

  const metal = {
    S:['#353942','#6b707c','#a6acb6','#d5d8dd','#f5f5f4','#fff'],
    B:['#57442d','#877457','#b9a67a','#dbcc9e','#f5e7c2','#fffbee'],
    G:['#563012','#976028','#c28b3d','#e9bd6a','#ffe4a0','#fffbdb']
  };
  function svg(coin,side,small=false){
    const id='mint'+(++serial)+'-', defs=[];
    const outer=metal[coin.rim], inner=metal[coin.core||coin.rim];
    const paint=k=>'url(#'+id+k+')';
    function gradient(k,col,stops,xy='x1="0" x2=".87" y1="0" y2="1"'){
      defs.push('<linearGradient id="'+id+k+'" '+xy+'>'+
        stops.map(([at,index])=>'<stop offset="'+at+'%" stop-color="'+col[index]+'"/>').join('')+'</linearGradient>');
    }
    const plane=[[0,1],[10,2],[24,4],[30,3],[49,2],[58,3],[69,4],[74,3],[88,2],[100,1]];
    const rim=[[0,2],[8,5],[21,4],[31,1],[39,3],[48,5],[59,2],[67,1],[83,4],[93,2],[100,1]];
    const inv=[[0,1],[22,3],[35,4],[54,5],[66,2],[91,3],[100,1]];
    gradient('base',outer,plane); gradient('lip',outer,rim);
    gradient('ridge',outer,inv,'x1=".17" x2=".95" y1="1" y2="0"');
    gradient('etch',inner,[[0,4],[25,2],[44,4],[64,3],[82,2],[100,3]],'x1="0" x2=".6" y1="0" y2="1"');
    if(coin.core) gradient('inner',inner,plane);
    function body(r,fill,stroke,w){
      const shape=coin.polygon?'<path d="'+polygon(r,12)+'"':'<circle cx="120" cy="120" r="'+r+'"';
      return shape+' fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linejoin="round"/>';
    }
    let base=body(119,paint('lip'),outer[1],1.1)+body(116.8,paint('ridge'),paint('ridge'),1.4)+
      body(114,paint('lip'),outer[3],.65)+body(111,paint('base'),outer[1],1.65)+body(109.7,'none',paint('lip'),1);
    if(coin.core){
      const radius={SGD:78,JPY:84,GBP:83,MXN:81,BRL:80}[coin.code]||77;
      base+='<circle cx="120" cy="120" r="'+radius+'" fill="'+paint('inner')+'" stroke="'+outer[1]+'" stroke-width="2.2"/>'+
        '<circle cx="120" cy="120" r="'+(radius-.6)+'" fill="none" stroke="'+paint('lip')+'" stroke-width="1.5"/>';
    }
    let artwork=illustration(coin.code,side,id,defs);
    if(['GBP','AUD','NZD','CHF','USD'].includes(coin.code))artwork+=beads(107,110);
    defs.push('<g id="'+id+'relief" font-family="Arial, Inscription, Indic, Tamil, sans-serif" font-weight="bold" text-anchor="middle" stroke-linejoin="round">'+artwork+'</g>');
    const ref='<use href="#'+id+'relief" ';
    const detail=ref+'x="1.1" y="1.6" fill="'+inner[0]+'" stroke="'+inner[0]+'" color="'+inner[0]+'" stroke-width="1.7" opacity=".77"/>'+
      ref+'x="-.92" y="-1" fill="'+inner[5]+'" stroke="'+inner[5]+'" color="'+inner[5]+'" stroke-width="1.7"/>'+
      ref+'fill="'+paint('etch')+'" stroke="'+inner[0]+'" stroke-width="'+(small?1.35:.72)+'" color="'+inner[0]+'"/>';
    let texture='';
    if(!small){
      defs.push('<filter id="'+id+'grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".78" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>');
      texture='<g opacity=".19" filter="'+paint('grain')+'"><circle cx="120" cy="120" r="118"/></g>';
      defs.push('<clipPath id="'+id+'bounds">'+body(118,'black','none',0)+'</clipPath>');
      texture='<g clip-path="'+paint('bounds')+'">'+texture+'</g>';
    }
    return '<svg class="mint" viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>'+defs.join('')+'</defs>'+base+detail+texture+'</svg>';
  }
  return {coins,svg};
})();
