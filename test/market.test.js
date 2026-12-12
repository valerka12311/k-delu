'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {evaluate,index,shortlist}=require('../public/market-match');
const job={id:'j',kind:'Задача',labels:['OCR','1С'],tools:[],tags:['ocr','erp'],company:'A',entity:'a',budget:50000,days:10,title:'T',task:'t',inputs:'d',kpi:'k'};
const expert={id:'e',kind:'Команда',labels:['OCR'],tools:[],name:'B',tags:['ocr'],entity:'b',price:null,days:null,refs:[{tags:['ocr'],level:2}]};
const sample={categories:{ocr:'OCR',erp:'1С'},jobs:[job],experts:[expert],version:1,testOnly:true};
test('Самоотклик, неверный процесс, превышение бюджета и срока исключены',()=>{
 for(const patch of [{entity:'a'},{tags:['erp']},{price:50001},{days:11}]) assert.equal(evaluate(job,{...expert,...patch}),null);
});
test('Отсутствующая цена и сроки не означают, что условия подходят',()=>{
 let p=evaluate(job,expert);
 assert.deepEqual(p.remaining,['erp']);
 assert.ok(p.rank<evaluate(job,{...expert,price:50000,days:10}).rank);
 assert.ok(p.rank<evaluate(job,{...expert,tags:job.tags}).rank);
});
test('Причины совпадения симметричны, повторные пары не создаются',()=>{
 const g=index(sample);
 assert.equal(g.jobs.get('j')[0],g.experts.get('e')[0]);
 assert.deepEqual(shortlist(g),[{jobId:'j',expertId:'e',rank:g.jobs.get('j')[0].rank,forJob:1,forExpert:1}]);
});
test('Кейс по другому направлению не улучшает позицию',()=>{
 assert.equal(evaluate(job,expert).rank,evaluate(job,{...expert,refs:[...expert.refs,{tags:['erp'],level:3}]}).rank);
});
test('Пустой результат допустим. Импорт повторов блокируется',()=>{
 const d={...sample,experts:[{...expert,tags:['erp']}]};
 assert.equal(index(d).count,0);
 assert.throws(()=>index({...sample,experts:[expert,expert]}));
 assert.throws(()=>index({...sample,testOnly:false}));
});
