const assert=require('node:assert/strict')
const rows=require('./public/report.json')
assert.equal(new Set(rows.map(r=>r[0])).size,59)
for(const r of rows){
 assert.equal(r.length,10)
 assert.ok(r.slice(5).every(x=>Number.isSafeInteger(x)&&x>=0))
 assert.ok(r[8]<=r[7]&&r[7]<=r[5]&&r[9]<=r[5]&&r[6]<=r[5])
}
assert.deepEqual([5,6,7,8,9].map(i=>rows.reduce((s,r)=>s+r[i],0)),[341971915,719713,134179197,109878708,39887919])
