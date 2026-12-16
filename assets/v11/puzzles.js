/* Original 2D controls on diegetic 3D stations. All input works by touch and keyboard. */
(() => {
  const families = {
    order:'sequence', tile:'sequence', mosaic:'sequence', tone:'sound', pulse:'sound', chord:'sound',
    dial:'dial', gears:'dial', calibrate:'dial', reflect:'dial', spectrum:'dial',
    pair:'match', wire:'match', logic:'match', flow:'match',
    grid:'grid', network:'grid', shutters:'grid', switch:'toggle',
    trace:'path', route:'path', echo:'path', constellation:'path', horizon:'path',
    balance:'balance', valves:'balance', anchor:'balance', scrub:'scrub'
  };
  const guidance = {
    order:'把记录按发生顺序放进轨道。', tile:'点选碎片，依次把它们嵌进凹槽。', mosaic:'逐格拼接碎片，点已放入的碎片可取回。',
    tone:'点音簧试听并录入，音簧可以重复。', pulse:'点触信号键，录入一个完整脉冲周期。', chord:'逐一敲响声部，再合成并核对整段和声。',
    dial:'逐轮拨动，核对每个刻窗读数。', gears:'从左到右拨动；拨轮也带动后一个轮。', calibrate:'逐个校正刻度。核对前可随时来回调节。',
    reflect:'调整镜面角度，让记录中的反射相互对齐。', spectrum:'移动滤镜，核对每一束光的色标。',
    pair:'先选左侧物件，再点与它配对的右侧物件。', wire:'先点端子，再选择对应接头。', logic:'为每段记录找到它唯一对应的证词。', flow:'从左侧泵口连接至各自的右侧接收器。',
    grid:'点一格会翻转它和上下左右相邻的格。', network:'点亮所需节点；边线会画出已经接通的部分。', shutters:'分别开启或关闭观察口，核对要留下的光。', switch:'拨动要求开启的开关，其余保持断开。',
    trace:'沿刻痕顺序连接点位。', route:'在图上标出经过的站点。', echo:'循着回声顺次连线，避开没有回应的节点。', constellation:'在目镜上按观测记录连星。', horizon:'依次布设星门路径，已放置的点会留下航线。',
    balance:'把选中的物件放到左盘，未选中留在右盘。', valves:'在两条支路间拨动配重，观察承载读数。', anchor:'选择要留在锚侧的物件，其余保留在另一侧。', scrub:'拖动时间轴，停在正确的一帧。'
  };
  const make=(tag,text,cls) => {const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;};
  const button=(text,handler,{cls='',step=null,pressed=null,title=''}={})=>{
    const b=make('button',text,cls);b.type='button';b.onclick=handler;
    if(step!=null)b.dataset.step=step;if(pressed!=null)b.setAttribute('aria-pressed',String(pressed));
    if(title)b.title=title;return b;
  };
  const equal=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((x,i)=>x===b[i]);
  const sort=a=>[...a].sort((x,y)=>x-y);
  function shape(puzzle){
    const c=puzzle.config,f=families[puzzle.type];
    if(!f||!c||c.solution===undefined)throw Error('Invalid puzzle: '+puzzle.title);
    return [f,c];
  }
  function makeState(puzzle){
    const [f,c]=shape(puzzle);
    return f==='dial'?c.labels.map(()=>0):f==='match'?c.left.map(()=>-1):f==='scrub'?0:[];
  }
  function verify(puzzle,value){
    const [f,c]=shape(puzzle);
    if(f==='scrub')return Number(value)===Number(c.solution);
    return ['balance','grid','toggle'].includes(f)?equal(sort(value),sort(c.solution)):equal(value,c.solution);
  }
  function values(c,k){
    const a=c.frames;
    return Array.isArray(a[k])?a[k]:a;
  }
  function mount(root,puzzle,{onSolved,onTap,fact='',progress}={}){
    const [f,c]=shape(puzzle);
    let value=makeState(puzzle),selected=-1,checked=false,tries=0,reveal=0,tempo=0,disposed=false;
    const prompt=make('p',puzzle.prompt,'note'),manual=make('p',guidance[puzzle.type],'muted');
    const controls=make('div');controls.dataset.ui=f;
    const status=make('p','','panel-hint');status.setAttribute('role','status');
    const actions=make('div',null,'puzzle-buttons');
    const apply=button('核对机关',()=>{
      if(checked)return;
      if(verify(puzzle,value)){
        checked=true;apply.disabled=true;controls.inert=true;
        status.textContent='机关已复位。';
        onSolved?.();
      }else{
        tries++;
        status.textContent=tries===1?'机关还没有响应。可以再检查刻痕、负载或顺序。':'仍未吻合；可以展开线索，不会影响结局。';
        onTap?.(115);
      }
    },{cls:'major',step:'check'});
    const reset=button('重置',()=>{value=makeState(puzzle);selected=-1;status.textContent='';draw();},{step:'reset'});
    const hint=button('查看线索',()=>{
      reveal++;
      status.textContent=puzzle.hint + (reveal>1&&fact?'　前一条档案：'+fact:'');
    },{step:'hint'});
    actions.append(apply,reset,hint);
    if(progress)root.append(make('p',progress,'muted'));
    root.append(prompt,manual,controls,status,actions);
    const frequencies=[261.63,329.63,392,440,523.25,587.33,659.25,783.99];
    function mutate(fn,focusFor=null){
      if(checked||disposed)return;
      const prior=document.activeElement?.dataset?.step;
      fn();status.textContent='';draw();
      const key=focusFor??prior;
      if(key!=null) Array.from(controls.querySelectorAll('[data-step]')).find(x=>x.dataset.step===key)?.focus({preventScroll:true});
    }
    function toggle(i){
      const list=new Set(value);
      if(list.has(i))list.delete(i);else list.add(i);
      value=[...list];
    }
    function sequence(labels,sound=false){
      const rail=make('div',null,'track');rail.setAttribute('aria-label','已录入顺序');
      if(!value.length)rail.append(make('span','· · ·','muted'));
      value.forEach((i,pos)=>rail.append(button((pos+1)+' · '+labels[i],()=>mutate(()=>{value.splice(pos,1)},'item-'+i),{step:'take-'+pos})));
      const keys=make('div',null,'opt-grid');
      labels.forEach((x,i)=>{
        const occupied=!sound&&value.includes(i);
        const b=button(x,()=>mutate(()=>{
          if(sound)onTap?.(frequencies[i%frequencies.length],puzzle.type==='chord'?.36:.19);
          if((sound||!value.includes(i))&&value.length<c.solution.length)value.push(i);
        }),{step:'item-'+i,pressed:occupied});if(occupied)b.disabled=true;keys.append(b);
      });
      if(sound){
        const listen=button(puzzle.type==='pulse'?'重放已录入脉冲':'试听已录入',()=>{
          if(!value.length){status.textContent='请先录入音符。';return;}
          clearTimeout(tempo);
          let idx=0;const play=()=>{if(disposed||idx>=value.length)return;onTap?.(frequencies[value[idx++]%frequencies.length],.24);tempo=setTimeout(play,350);};play();
        },{step:'play'});
        keys.append(listen);
      }
      controls.append(rail,keys);
    }
    function bank(){
      const grid=make('div',null,'dial-bank');
      c.labels.forEach((title,i)=>{
        const row=make('div'), label=make('label',title), out=make('output',values(c,i)[value[i]]);
        out.setAttribute('aria-live','polite');
        const shift=d=>mutate(()=>{
          const count=values(c,i).length;value[i]=(value[i]+d+count)%count;
          if(puzzle.type==='gears'&&i+1<c.labels.length){const n=values(c,i+1).length;value[i+1]=(value[i+1]-d+n)%n}
        });
        if(puzzle.type==='spectrum'||puzzle.type==='calibrate'){
          const input=make('input',null,'scrubber');input.type='range';input.min='0';input.max=String(values(c,i).length-1);input.value=String(value[i]);
          input.dataset.step='range-'+i;input.setAttribute('aria-label',title);input.oninput=()=>{value[i]=Number(input.value);out.textContent=values(c,i)[value[i]];status.textContent='';};
          row.append(label,input,out);
        }else{
          const l=button('‹',()=>shift(-1),{step:'prev-'+i,title:title+' 反向'}),r=button('›',()=>shift(1),{step:'next-'+i,title:title+' 正向'});
          l.setAttribute('aria-label',title+' 反向');r.setAttribute('aria-label',title+' 正向');row.append(label,out,l,r);
        }
        grid.append(row);
      });controls.append(grid);
    }
    function matching(){
      const grid=make('div',null,'circuit'),left=make('div',null,'column'),right=make('div',null,'column');
      c.left.forEach((x,i)=>{
        const suffix=value[i]===-1?'':' → '+c.right[value[i]];
        left.append(button(x+suffix,()=>mutate(()=>{selected=i}),{step:'left-'+i,pressed:selected===i}));
      });
      c.right.forEach((x,i)=>{
        const assigned=value.indexOf(i);
        right.append(button((puzzle.type==='wire'?'◌ ':'')+x+(assigned>=0?' ⦿':''),()=>mutate(()=>{
          if(selected<0){selected=value.indexOf(-1);if(selected<0)selected=0;}
          const other=value.indexOf(i);if(other>=0)value[other]=-1;
          value[selected]=i;selected=-1;
        }),{step:'right-'+i,pressed:assigned>=0}));
      });
      grid.append(left,right);controls.append(grid);
    }
    function path(){
      const map=make('div',null,'route-map'), points=c.nodes.map((_,i)=>{
        const a = -Math.PI/2+2*Math.PI*i/c.nodes.length;
        return [50+35*Math.cos(a),50+30*Math.sin(a)];
      });
      const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 100 100');svg.setAttribute('preserveAspectRatio','none');
      const line=document.createElementNS(svg.namespaceURI,'polyline');line.setAttribute('points',value.map(i=>points[i].join(',')).join(' '));line.setAttribute('fill','none');line.setAttribute('stroke','#d7bd83');line.setAttribute('stroke-width','.8');svg.append(line);map.append(svg);
      c.nodes.forEach((x,i)=>{
        const step=value.indexOf(i);
        const b=button((step<0?'':(step+1)+'·')+x,()=>mutate(()=>{
          const where=value.indexOf(i);
          if(where>=0)value.splice(where);else if(value.length<c.solution.length)value.push(i);
        }),{step:'node-'+i,pressed:step>=0});
        b.style.left=points[i][0]+'%';b.style.top=points[i][1]+'%';map.append(b);
      });controls.append(map);
    }
    function matrix(){
      const grid=make('div',null,'board');grid.style.setProperty('--n',c.size);
      for(let i=0;i<c.size*c.size;i++){
        const on=value.includes(i), row=Math.floor(i/c.size), col=i%c.size;
        const display=puzzle.type==='network'?(on?'◉':'◎'):puzzle.type==='shutters'?(on?'▤':'▥'):(on?'✦':'·');
        const b=button(display,()=>mutate(()=>{
          toggle(i);
          if(puzzle.type==='grid'){
            for(const [x,y] of [[row-1,col],[row+1,col],[row,col-1],[row,col+1]]) if(Math.min(x,y)>=0&&Math.max(x,y)<c.size)toggle(x*c.size+y);
          }
        }),{step:'cell-'+i,pressed:on});
        b.setAttribute('aria-label','第'+(row+1)+'行 第'+(col+1)+'列');grid.append(b);
      }
      controls.append(grid);
    }
    function switches(){
      const row=make('div',null,'opt-grid');
      c.items.forEach((x,i)=>row.append(button((value.includes(i)?'● ':'○ ')+x,()=>mutate(()=>toggle(i)),{step:'switch-'+i,pressed:value.includes(i)})));
      controls.append(row);
    }
    function weights(){
      const left=value.reduce((a,i)=>a+c.weights[i],0),right=c.weights.reduce((a,b)=>a+b,0)-left;
      const labels=puzzle.type==='valves'?['回流','供能']:puzzle.type==='anchor'?['锚侧','随身']:['左盘','右盘'];
      controls.append(make('div',labels[0]+' '+left+'  |  '+labels[1]+' '+right,'stamp'));
      const grouping=make('div',null,'circuit'),a=make('div',null,'column'),b=make('div',null,'column');
      a.append(make('strong',labels[0]));b.append(make('strong',labels[1]));
      c.items.forEach((x,i)=>{
        const on=value.includes(i);
        (on?a:b).append(button(x+' · '+c.weights[i],()=>mutate(()=>toggle(i)),{step:'mass-'+i,pressed:on}));
      });grouping.append(a,b);controls.append(grouping);
    }
    function scanner(){
      const card=make('div',c.frames[value],'stamp'),input=make('input',null,'scrubber');input.type='range';input.min='0';input.max=String(c.frames.length-1);input.value=String(value);
      input.dataset.step='scrub';input.setAttribute('aria-label','记忆时间轴');
      input.oninput=()=>{value=Number(input.value);card.textContent=c.frames[value];status.textContent='';};
      controls.append(card,input);
    }
    function draw(){
      controls.replaceChildren();
      if(f==='sequence'||f==='sound')sequence(f==='sound'?c.notes:c.items,f==='sound');
      else if(f==='dial')bank();else if(f==='match')matching();else if(f==='path')path();else if(f==='grid')matrix();
      else if(f==='toggle')switches();else if(f==='balance')weights();else scanner();
    }
    draw();
    return ()=>{disposed=true;clearTimeout(tempo);};
  }
  window.BOBO_PUZZLES={mount,verify,families};
})();
