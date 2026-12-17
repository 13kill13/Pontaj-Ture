const assert = require('node:assert/strict');
const vm = require('node:vm');
const source = require('node:fs').readFileSync(require.resolve('../app.js'), 'utf8');
const noop = () => {};
const remote = {updated_at:'2026-12-01', config_json:{calendars:[{assignments:{day:'N'}}], holidaysData:{days:[]}}};
const client = {from(){return this}, select(){return this}, eq(){return this}, async maybeSingle(){return {data:structuredClone(remote)}}};
const code = ['canonicalStateJson','conflictKey','hasLocalRecords','loadDataFromSupabase'].map(name =>
  source.match(new RegExp('(?:async )?function '+name+'\\([^]*?\\n}'))[0]).join('\n');

(async () => {
  for (const filled of [false,true]) {
    let prompts = 0;
    const context = vm.createContext({
      currentUser:{id:'test'}, navigator:{onLine:true}, supabaseClient:client,
      state:{calendars:[{assignments:filled ? {day:'Z'} : {}}]},
      localCloudDirty:false, cloudPending:false, lastCloudUpdatedAt:null,
      cloudConflictPrompt:false, deferredConflict:'', uiChoice:async()=>{prompts++;return null},
      setAccountStatus:noop, subscribeCloudChanges:noop, saveCloudTs:noop, localStorage:{setItem:noop},
      STORAGE_KEY:'test', normalizeCalendar:noop, renderAll:noop, syncVisualsAfterCloudPull:noop
    });
    vm.runInContext(code,context);
    assert.equal(await context.loadDataFromSupabase('test'), !filled);
    await context.loadDataFromSupabase('test');
    assert.equal(prompts, filled ? 1 : 0);
    assert.equal(context.state.calendars[0].assignments.day, filled ? 'Z' : 'N');
  }
  console.log('Sync OK · dispozitiv gol, ture locale, conflict amânat');
})().catch(error=>{console.error(error);process.exitCode=1});
