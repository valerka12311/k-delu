const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../public/market-match.js');
const run=(test,assert,M)=>{
  const fixture={
    categories:{ocr:'Документы',erp:'1С'},testOnly:true,version:1,
    jobs:Array.from({length:7},(_,i)=>({id:'J'+i,company:'=SUM(A1)',kind:'Пример',title:'Проверить "счёт"; оплату',task:'',inputs:'',kpi:'',tags:['ocr','erp'],labels:[],tools:[]})),
    experts:Array.from({length:8},(_,i)=>({id:'E'+i,name:'Команда '+i,kind:'Команда',refs:[],tags:['ocr'],labels:[],tools:[]}))
  };
  const graph=M.index(fixture);
  const rows=M.recommendations(fixture,graph);
  test('Рекомендации сохраняют обе позиции и показывают общие пары первыми',()=>{
    assert.equal(rows.length,M.shortlist(graph).length);
    assert.equal(new Set(rows.map(p=>p.jobId+'/'+p.expertId)).size,rows.length);
    assert.ok(rows.some(p=>!p.both));
    assert.ok(rows[0].both);
    for(const p of rows){
      const inJobs=graph.jobs.get(p.jobId).slice(0,5).some(t=>t.expertId===p.expertId);
      const inExperts=graph.experts.get(p.expertId).slice(0,5).some(t=>t.jobId===p.jobId);
      assert.equal(p.both,inJobs&&inExperts);
      assert.equal(p.common,'Документы');
      assert.equal(p.missing,'1С, Цена, Срок');
    }
  });
  test('CSV сохраняет кириллицу, разделители и нейтрализует формулы в загруженных строках',()=>{
    const csv=M.recommendationsCSV(rows);
    assert.ok(csv.startsWith('\uFEFF'));
    assert.equal(csv.split('\r\n').length,1+rows.length);
    assert.ok(csv.includes("\"'=SUM(A1)\""));
    assert.ok(csv.includes('Проверить ""счёт""; оплату'));
  });
};
run(test,assert,M);

test('У учебных профилей и задач есть выбор без импорта внешних материалов',()=>{
  const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
  const box={window:{}};
  for(const file of ['market-example.js','market-fixtures.js']){
    const source=fs.readFileSync(path.join(__dirname,'..','public',file),'utf8');
    vm.runInNewContext(source,box);
  }
  const d=box.window.marketExample;
  assert.ok(d.jobs.every(j=>j.source==='Демо'&&!j.url));
  assert.ok(d.experts.every(e=>e.source==='Демо'&&!e.url));
  const graph=M.index(d);
  for (const map of [graph.jobs,graph.experts]) for (const rows of map.values()) assert.ok(rows.length>=2);
  assert.ok(M.recommendations(d,graph).some(p=>p.both));
});
