import { CreateMLCEngine } from 'https://esm.run/@mlc-ai/web-llm@0.2.89';

const MODEL = 'Qwen3-0.6B-q4f16_1-MLC';
let engine = null;
let loading = null;

self.onmessage = async event => {
  const data = event.data || {};
  if (data.type === 'prepare') {
    if (engine) { self.postMessage({ type:'ready' }); return; }
    if (loading) return;
    if (!navigator.gpu) { self.postMessage({ type:'unsupported', message:'Acest browser nu oferă WebGPU pentru AI local.' }); return; }
    loading = (async () => {
      try {
        const adapter = await navigator.gpu.requestAdapter();
        if (!adapter) throw new Error('Dispozitivul nu are un adaptor GPU disponibil pentru AI local.');
        engine = await CreateMLCEngine(MODEL, {
          initProgressCallback: progress => self.postMessage({
            type:'progress', progress:Number(progress?.progress)||0,
            text:String(progress?.text||'Pregătesc modelul pe dispozitiv…')
          })
        });
        self.postMessage({ type:'ready', model:MODEL });
      } catch (error) {
        engine = null;
        self.postMessage({ type:'error', message:String(error?.message||'Modelul local nu a putut fi pregătit.') });
      } finally { loading = null; }
    })();
    return;
  }
  if (data.type === 'chat') {
    if (!engine) { self.postMessage({ type:'error', requestId:data.requestId, message:'Pregătește mai întâi modelul local.' }); return; }
    try {
      const stream = await engine.chat.completions.create({
        messages:Array.isArray(data.messages)?data.messages:[],
        temperature:.65,
        max_tokens:900,
        stream:true
      });
      for await (const chunk of stream) {
        const token=chunk.choices?.[0]?.delta?.content;
        if(token)self.postMessage({ type:'token', requestId:data.requestId, token });
      }
      self.postMessage({ type:'done', requestId:data.requestId });
    } catch (error) {
      self.postMessage({ type:'error', requestId:data.requestId, message:String(error?.message||'Modelul local nu a putut răspunde.') });
    }
  }
};
