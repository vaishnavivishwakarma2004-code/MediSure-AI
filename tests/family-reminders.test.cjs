const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const data = new Map([
  ['familyMembers', [{id:'m1', name:'Mom', relation:'Parent'}]],
  ['familyMedicines', [{id:'r1', memberId:'m1', name:'Example medicine', dose:'As prescribed', time:'09:00', active:true}]],
  ['notifications', true]
]);
const messages = [], browserNotifications = [];
class FixedDate extends Date {
  constructor(...args) { super(...(args.length ? args : [2026,10,30,9,1,0])); }
}
class BrowserNotification {
  static permission = 'granted';
  constructor(title, options) { browserNotifications.push({title, options}); }
}
function load() {
  let tick;
  const context = vm.createContext({
    Date:FixedDate, Notification:BrowserNotification,
    document:{body:{dataset:{page:'dashboard'}}, querySelector:()=>null, addEventListener(){}},
    window:{Notification:BrowserNotification, addEventListener(){}},
    MediStore:{read:(key,fallback)=>data.has(key)?data.get(key):fallback, write:(key,value)=>(data.set(key,value),true)},
    MediUI:{escape:value=>String(value), icon:()=>'', toast:value=>messages.push(value), modal(){}},
    setInterval:callback=>{tick=callback;}, setTimeout(){}, MutationObserver:class{}
  });
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../web/js/family.js'),'utf8'),context);
  return tick;
}
const tick = load();
assert.equal(messages.length,1);
assert.equal(browserNotifications.length,1);
assert.match(messages[0],/Mom.*Example medicine/);
tick();
load();
assert.equal(messages.length,1,'same reminder must not appear again after page reload');
assert.equal(browserNotifications.length,1);
console.log('PASS: family reminder fires once at due time and stays deduplicated across reloads.');
