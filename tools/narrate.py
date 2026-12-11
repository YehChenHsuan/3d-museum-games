# 依 tour-timings.json 把每段旁白配到影片上。
# 每段旁白先用 TTS 產生音檔（預設 edge-tts，也就是 Edge 瀏覽器「大聲朗讀」用的同一組語音），
# 若 narration.json 的 audio 欄位已有自然語音音檔，就直接用那個檔案。
import json,subprocess,sys,os,asyncio
out=sys.argv[1] if len(sys.argv)>1 else 'out'
voice=os.environ.get('VOICE','zh-TW-HsiaoChenNeural')
segs={}
for g in ['BeneathTheGrass','WildbankZoo']:
    d=json.load(open(f'{g}/narration.json',encoding='utf-8'))
    for s in d['segments']:segs[s['id']]=(g,s)
tm=json.load(open(f'{out}/tour-timings.json'))
async def tts(text,path):
    import edge_tts
    await edge_tts.Communicate(text,voice,rate='+0%').save(path)
inputs=['-i',f'{out}/raw.webm'];filters=[];n=0;srt=[]
def ts(t):h=int(t//3600);m=int(t%3600//60);s=t%60;return f'{h:02}:{m:02}:{s:06.3f}'.replace('.',',')
for k,m in enumerate(tm['marks']):
    g,s=segs[m['id']]
    path=os.path.join(g,s['audio']) if s.get('audio') else f'{out}/{m["id"]}.mp3'
    if not s.get('audio'):asyncio.run(tts(s['text'],path))
    n+=1;inputs+=['-i',path];ms=int(m['t']*1000)
    filters.append(f'[{n}:a]adelay={ms}|{ms}[a{n}]')
    srt.append(f"{k+1}\n{ts(m['t'])} --> {ts(m['t']+s['dur'])}\n{s['text']}\n")
open(f'{out}/narration.srt','w',encoding='utf-8').write('\n'.join(srt))
mix=''.join(f'[a{i}]' for i in range(1,n+1))+f'amix=inputs={n}:normalize=0,volume=1.6[aout]'
subprocess.run(['ffmpeg','-y',*inputs,'-filter_complex',';'.join(filters+[mix]),'-map','0:v','-map','[aout]','-c:v','libx264','-preset','medium','-crf','22','-pix_fmt','yuv420p','-r','30','-c:a','aac','-b:a','160k','-shortest',f'{out}/museum-tour.mp4'],check=True)
print('ok',f'{out}/museum-tour.mp4')
