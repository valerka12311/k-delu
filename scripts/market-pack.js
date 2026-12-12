'use strict';
const fs = require('node:fs');
const {index,shortlist}=require('../public/market-match');
const [, , source, target]=process.argv;
if(!source || !target) throw Error('node scripts/market-pack.js source.json result.json');
const pack=JSON.parse(fs.readFileSync(source,'utf8'));
const graph=index(pack);
pack.pairs=shortlist(graph);
pack.stats={vacancies:pack.jobs.length, customers:new Set(pack.jobs.filter(j=>j.entity).map(j=>j.entity)).size,
  anonymousProjects:pack.jobs.filter(j=>!j.entity).length, experts:pack.experts.length,
  individual:pack.experts.filter(e=>e.kind==='Частный специалист').length,
  archive:pack.jobs.filter(j=>j.kind.includes('Архив')).length,
  shortlist:pack.pairs.length,
  jobsWithoutCandidates:[...graph.jobs.values()].filter(r=>!r.length).length,
  expertsWithoutJobs:[...graph.experts.values()].filter(r=>!r.length).length,
  minCandidates:Math.min(...Array.from(graph.jobs.values(),r=>r.length)),
  minJobs:Math.min(...Array.from(graph.experts.values(),r=>r.length))};
fs.writeFileSync(target,JSON.stringify(pack));
console.log(pack.stats);
