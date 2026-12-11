# 把錄好的導覽畫面剪成「一段畫面配一段旁白」的成片。
# 1. 讀出畫面最下方的段落代碼（tour.js 在錄影模式畫的），找到每段在影片裡真正開始與結束的時間。
# 2. 每段旁白先用 TTS 產生音檔（預設 edge-tts，也就是 Edge「大聲朗讀」的同一組語音）；
#    若 narration.json 的 audio 欄位已有自然語音音檔，就直接用那個檔案（之後換音檔只要重跑這一步）。
# 3. 每段畫面剪成和旁白一樣長：多出的等待畫面剪掉，不夠長就停在最後一格補足。
import json,subprocess,sys,os,asyncio
out=sys.argv[1] if len(sys.argv)>1 else 'out'
raw=f'{out}/raw.webm';voice=os.environ.get('VOICE','zh-TW-HsiaoChenNeural')
W,H,FPS,STRIP=1280,720,20,8
segs={}
for g,base in [('BeneathTheGrass',0),('WildbankZoo',32)]:
    d=json.load(open(f'{g}/narration.json',encoding='utf-8'))
    for k,s in enumerate(d['segments']):segs[base+k+1]=(g,s)
def probe(p):return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p]).decode().strip())
marks_path=f'{out}/marks.json'
if os.path.exists(marks_path):
    # 逐格錄影（record-frames.mjs）：時間點已知，直接讀 marks.json
    mk=json.load(open(marks_path,encoding='utf-8'));raw=f'{out}/raw.mp4';STRIP=0
    ids={s['id']:c for c,(g,s) in segs.items()}
    seen={};last={}
    for game in ('grass','zoo'):
        p0,p1=mk['parts'][game];lst=[m for m in mk['segments'] if m['id'] in ids and p0<=m['t']<=p1]
        for i,m in enumerate(lst):
            c=ids[m['id']];seen[c]=m['t'];last[c]=lst[i+1]['t'] if i+1<len(lst) else p1
    hub_out=mk['parts'].get('hubOut')
else:
    hub_out=None
    # 1. 解碼段落代碼
    data=subprocess.check_output(['ffmpeg','-v','error','-i',raw,'-vf',f'fps={FPS},crop=160:{STRIP}:0:{H-STRIP},format=gray','-f','rawvideo','-'])
    fw=160*STRIP;seen={};last={};n=len(data)//fw
    for f in range(n):
        row=data[f*fw+4*160:f*fw+5*160]
        v=[sum(row[c*16+4:c*16+12])/8 for c in range(10)]
        if not(v[0]>150 and v[9]>150 and v[1]<100 and v[8]<100):continue
        code=0
        for b in v[2:8]:code=code*2+(1 if b>128 else 0)
        if code not in segs:continue
        t=f/FPS;seen.setdefault(code,t);last[code]=t+1/FPS
order=sorted(seen,key=lambda c:seen[c])
missing=[segs[c][1]['id'] for c in segs if c not in seen]
print('found',len(order),'segments; missing',missing)
if not order:sys.exit('no segment markers found in video')
dur=probe(raw)
# 2. 旁白音檔
async def tts(text,path):
    import edge_tts
    await edge_tts.Communicate(text,voice).save(path)
clips=[];vf=f'crop={W}:{H-STRIP}:0:0,scale={W}:{H},setsar=1,fps=30,format=yuv420p'
def clip(name,start,length,pad=0):
    # 畫面不夠長就停在最後一格補足；輸出長度固定，旁白才不會錯位
    p=f'{out}/{name}.mp4';f=vf+f',tpad=stop_mode=clone:stop_duration={pad+3:.3f}'
    subprocess.run(['ffmpeg','-v','error','-y','-ss',f'{start:.3f}','-t',f'{length:.3f}','-i',raw,'-vf',f,'-t',f'{length+pad:.3f}','-an','-c:v','libx264','-preset','medium','-crf','18',p],check=True)
    clips.append((p,length+pad));return length+pad
# 片頭：大廳畫面
clip('c00_hub',0.6,min(4.0,seen[order[0]]-0.6))
timeline=[];t=sum(c[1] for c in clips)
for i,c in enumerate(order):
    g,s=segs[c];a=os.path.join(g,s['audio']) if s.get('audio') else f'{out}/{s["id"]}.mp3'
    if not s.get('audio'):asyncio.run(tts(s['text'],a))
    al=probe(a);start=seen[c]
    end=seen[order[i+1]] if i+1<len(order) and (order[i+1]>=32)==(c>=32) else last[c]
    avail=max(0.2,end-start);L=max(al+0.7,min(avail,s['dur']),2.5)
    got=min(avail,L);used=clip(f'c{i+1:02}_{s["id"]}',start,got,L-got)
    timeline.append({'id':s['id'],'start':round(t,3),'audio':a,'audioLen':round(al,3),'text':s['text'],'src':round(start,3)});t+=used
# 片尾：回到大廳
if hub_out:clip('c99_hub',hub_out[0]+.3,min(3.0,hub_out[1]-hub_out[0]-.3))
else:
    tail=last[order[-1]]+1.2
    if tail+1<dur:clip('c99_hub',tail,min(3.0,dur-tail))
open(f'{out}/list.txt','w').write(''.join(f"file '{os.path.basename(p)}'\n" for p,_ in clips))
subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',f'{out}/list.txt','-c','copy',f'{out}/video.mp4'],check=True)
# 3. 混音與字幕
inputs=['-i',f'{out}/video.mp4'];filters=[]
for k,e in enumerate(timeline):
    inputs+=['-i',e['audio']];ms=int((e['start']+0.25)*1000);filters.append(f'[{k+1}:a]adelay={ms}|{ms}[a{k+1}]')
n=len(timeline);mix=''.join(f'[a{i}]' for i in range(1,n+1))+f'amix=inputs={n}:normalize=0,volume=1.6,apad[aout]'
subprocess.run(['ffmpeg','-v','error','-y',*inputs,'-filter_complex',';'.join(filters+[mix]),'-map','0:v','-map','[aout]','-c:v','copy','-c:a','aac','-b:a','160k','-shortest',f'{out}/museum-tour.mp4'],check=True)
def ts(x):h=int(x//3600);m=int(x%3600//60);s=x%60;return f'{h:02}:{m:02}:{s:06.3f}'.replace('.',',')
open(f'{out}/narration.srt','w',encoding='utf-8').write('\n'.join(f"{k+1}\n{ts(e['start']+0.25)} --> {ts(e['start']+0.25+e['audioLen'])}\n{e['text']}\n" for k,e in enumerate(timeline)))
json.dump({'video':probe(f'{out}/museum-tour.mp4'),'voice':voice,'missing':missing,'segments':[{k:v for k,v in e.items() if k!='audio'} for e in timeline]},open(f'{out}/tour-timings.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
print('ok',f'{out}/museum-tour.mp4',probe(f'{out}/museum-tour.mp4'))
