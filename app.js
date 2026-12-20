
const $=id=>document.getElementById(id), today=()=>new Date().toLocaleDateString('en-CA');

const defaults=[
{name:"صدر دجاج مطبوخ سادة",k:165,p:31,c:0,f:3.6},
{name:"رز أبيض مطبوخ",k:130,p:2.7,c:28.2,f:.3},
{name:"بيض كامل",k:143,p:12.6,c:.7,f:9.5},
{name:"لبن نادك/مراعي كامل الدسم",k:61,p:3.2,c:4.8,f:3.3},
{name:"حليب كامل الدسم",k:58,p:3,c:4.7,f:3.2},
{name:"صامولي أبيض (تقديري)",k:275,p:9,c:52,f:3.5},
{name:"خبز بني (تقديري)",k:250,p:9,c:45,f:4},
{name:"بسبوسة (تقديري)",k:350,p:5,c:50,f:15},
{name:"خيار",k:15,p:.7,c:3.6,f:.1},
{name:"طماطم",k:18,p:.9,c:3.9,f:.2},
{name:"زيت زيتون",k:884,p:0,c:0,f:100},
{name:"زبدة",k:717,p:.9,c:.1,f:81.1},
{name:"جبن سائل كامل الدسم (تقديري)",k:250,p:8,c:5,f:22},
{name:"عسل",k:304,p:.3,c:82.4,f:0},
{name:"سكر",k:387,p:0,c:100,f:0},
{name:"تمر",k:282,p:2.5,c:75,f:.4},
{name:"فول سوداني",k:567,p:25.8,c:16.1,f:49.2},
{name:"لحم مطبوخ متوسط الدهن (تقديري)",k:250,p:26,c:0,f:16},
{name:"دجاج مطبوخ مع تتبيلة (غير معتمد)",k:175,p:29,c:2,f:5}
];

let db=JSON.parse(localStorage.getItem('macrotrack_db')||'null')||{foods:defaults,recipes:[],entries:{},goals:{k:2400,p:134,c:300,f:67.1}};

const save=()=>localStorage.setItem('macrotrack_db',JSON.stringify(db));
const dayEntries=()=>db.entries[today()]||[];

function totals(items){
return items.reduce((a,x)=>{
a.k+=x.k;a.p+=x.p;a.c+=x.c;a.f+=x.f;
return a;
},{k:0,p:0,c:0,f:0});
}

const n=x=>Math.round(x*10)/10;

function render(){
let t=totals(dayEntries());
$('calTotal').textContent=Math.round(t.k);
$('calRemain').textContent=`المتبقي ${Math.max(0,db.goals.k-t.k).toFixed(0)} من ${db.goals.k} سعرة`;

$('macroCards').innerHTML=[
['بروتين',t.p,db.goals.p],
['كارب',t.c,db.goals.c],
['دهون',t.f,db.goals.f]
].map(([name,v,g])=>`<div class="metric"><b>${n(v)}غ</b><span>${name} · الهدف ${g}غ</span><div class="bar"><i style="width:${Math.min(100,v/g*100)}%"></i></div></div>`).join('');

$('dateLabel').textContent=today();

$('todayMeals').innerHTML=dayEntries().length?
dayEntries().map((x,i)=>`<div class="foodrow"><div>${x.name}<small>${x.meal} · ${x.grams}غ · ${Math.round(x.k)} سعرة</small><small>بروتين ${n(x.p)} · كارب ${n(x.c)} · دهون ${n(x.f)}</small></div><button class="danger" data-del="${i}">حذف</button></div>`).join(''):
'<p class="sub">لم تضف وجبات بعد.</p>';

document.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{
db.entries[today()].splice(+b.dataset.del,1);
save();render();
});

$('foodSelect').innerHTML=db.foods.map((f,i)=>`<option value="${i}">${f.name}</option>`).join('');

$('recipeList').innerHTML=db.recipes.length?
db.recipes.map((r,i)=>`<div class="foodrow"><div>${r.name}<small>لكل 100غ: ${r.k} سعرة · بروتين ${r.p}غ · كارب ${r.c}غ · دهون ${r.f}غ</small></div><button class="secondary" data-recipe="${i}">حذف</button></div>`).join(''):
'<p class="sub">لا توجد وصفات محفوظة.</p>';

document.querySelectorAll('[data-recipe]').forEach(b=>b.onclick=()=>{
db.recipes.splice(+b.dataset.recipe,1);
db.foods=db.foods.filter(f=>!f.recipe);
save();render();
});
}

function preview(){
let f=db.foods[+$('foodSelect').value],g=+$('grams').value;
if(!f||!g){$('preview').textContent='أدخل الكمية لعرض القيم';return}
let a=['k','p','c','f'].map(k=>n(f[k]*g/100));
$('preview').textContent=`${Math.round(a[0])} سعرة · بروتين ${a[1]}غ · كارب ${a[2]}غ · دهون ${a[3]}غ`;
}

$('foodSelect').onchange=preview;
$('grams').oninput=preview;

$('addFood').onclick=()=>{
let f=db.foods[+$('foodSelect').value],g=+$('grams').value;
if(!g||g<1)return alert('أدخل كمية صحيحة');
db.entries[today()]??=[];
db.entries[today()].push({
name:f.name,meal:$('mealType').value,grams:g,
k:f.k*g/100,p:f.p*g/100,c:f.c*g/100,f:f.f*g/100
});
save();$('grams').value='';preview();render();
alert('تمت إضافة الوجبة');
};

function addPreset(items,meal){
db.entries[today()]??=[];
for(const [name,g] of items){
let f=db.foods.find(x=>x.name===name);
if(f)db.entries[today()].push({
name:f.name,meal,grams:g,
k:f.k*g/100,p:f.p*g/100,c:f.c*g/100,f:f.f*g/100
});
}
save();render();
alert('أضيفت الوجبة. راجع الكميات قبل الاعتماد النهائي.');
}

// الأزرار الاختيارية: لا توقف التطبيق إذا لم تكن موجودة
const presetChicken=$('presetChicken');
if(presetChicken){
presetChicken.onclick=()=>addPreset([
["صدر دجاج مطبوخ سادة",280],
["رز أبيض مطبوخ",200],
["لبن نادك/مراعي كامل الدسم",250]
],"الغداء");
}

const presetBreakfast=$('presetBreakfast');
if(presetBreakfast){
presetBreakfast.onclick=()=>addPreset([
["بيض كامل",200],
["صامولي أبيض (تقديري)",160],
["حليب كامل الدسم",400]
],"الفطور");
}

const presetEggs=$('presetEggs');
if(presetEggs){
presetEggs.onclick=()=>addPreset([
["بيض كامل",200]
],"سناك");
}

$('saveFood').onclick=()=>{
let name=$('newName').value.trim();
let vals=['newK','newP','newC','newF'].map(id=>Number($(id).value));
if(!name||vals.some(v=>!Number.isFinite(v)||v<0))return alert('أكمل الاسم والقيم بشكل صحيح');
db.foods.push({name,k:vals[0],p:vals[1],c:vals[2],f:vals[3]});
save();render();$('newName').value='';
alert('تم حفظ الطعام');
};

$('saveRecipe').onclick=()=>{
let name=$('recipeName').value.trim();
let yieldG=+$('recipeYield').value;
let lines=$('recipeIngredients').value.trim().split('\n');
if(!name||!yieldG||!lines.length)return alert('أدخل الاسم والمكونات والوزن النهائي');
let sum={k:0,p:0,c:0,f:0};

for(let line of lines){
let a=line.split(',').map(x=>x.trim());
let g;

if(a.length===6){
g=+a[1];
if(!g||a.slice(2).some(x=>!Number.isFinite(+x)))return alert('راجع السطر القديم: الاسم، غرام، سعرة، بروتين، كارب، دهون');
let vals=a.slice(2).map(Number);
['k','p','c','f'].forEach((key,j)=>sum[key]+=g*vals[j]/100);
continue;
}

if(a.length!==8)return alert('راجع تنسيق السطر: الاسم، الكمية، الوحدة، غرامات الملعقة، سعرة، بروتين، كارب، دهون');

let qty=Number(a[1]),unit=a[2],gramsPerSpoon=Number(a[3]),vals=a.slice(4).map(Number);

if(!a[0]||!Number.isFinite(qty)||qty<=0||!['غرام','ملعقة'].includes(unit)||!Number.isFinite(gramsPerSpoon)||gramsPerSpoon<0||vals.some(v=>!Number.isFinite(v)||v<0))return alert('راجع الكمية والوحدة والقيم في هذا السطر');

if(unit==='ملعقة'&&gramsPerSpoon<=0)return alert('أدخل وزن الملعقة بالغرام لهذا المكوّن');
if(unit==='غرام'&&gramsPerSpoon!==0)return alert('اكتب 0 في خانة غرامات الملعقة عند اختيار الغرام');

g=unit==='ملعقة'?qty*gramsPerSpoon:qty;
['k','p','c','f'].forEach((key,j)=>sum[key]+=g*vals[j]/100);
}

let recipe={
name,
...Object.fromEntries(Object.entries(sum).map(([k,v])=>[k,n(v/yieldG*100)]))
};

db.recipes.push(recipe);
db.foods.push({...recipe,recipe:true});
save();render();
$('recipeName').value='';
$('recipeIngredients').value='';
$('recipeYield').value='';
alert('تم حفظ الوصفة وحساب قيمها لكل 100غ');
};

$('saveGoals').onclick=()=>{
let vals=['goalK','goalP','goalC','goalF'].map(id=>+$(id).value);
if(vals.some(x=>!x||x<0))return alert('أدخل أهدافاً صحيحة');
db.goals={k:vals[0],p:vals[1],c:vals[2],f:vals[3]};
save();render();alert('تم حفظ الأهداف');
};

function exportDB(){
let blob=new Blob([JSON.stringify(db,null,2)],{type:'application/json'});
let a=document.createElement('a');
a.href=URL.createObjectURL(blob);
a.download='MacroTrack-backup.json';
a.click();
URL.revokeObjectURL(a.href);
}

$('export').onclick=exportDB;
$('backupTop').onclick=exportDB;
$('importBtn').onclick=()=>$('importFile').click();

$('importFile').onchange=async e=>{
try{
let x=JSON.parse(await e.target.files[0].text());
if(!x.foods||!x.entries||!x.goals)throw 0;
db=x;save();render();alert('تم استيراد النسخة');
}catch{alert('ملف النسخة غير صالح')}
};

$('clearDay').onclick=()=>{
if(confirm('حذف جميع تسجيلات اليوم؟')){
db.entries[today()]=[];
save();render();
}
};

$('historyDate').value=today();

$('historyDate').onchange=()=>{
let arr=db.entries[$('historyDate').value]||[];
$('historyMeals').innerHTML=arr.length?
arr.map(x=>`<div class="foodrow"><div>${x.name}<small>${x.meal} · ${x.grams}غ · ${Math.round(x.k)} سعرة</small></div></div>`).join(''):
'<p class="sub">لا توجد تسجيلات لهذا اليوم على هذا الجهاز.</p>';
};

function tab(t){
document.querySelectorAll('.view').forEach(x=>x.classList.toggle('active',x.id===t));
document.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('active',x.dataset.tab===t));
if(t==='history')$('historyDate').dispatchEvent(new Event('change'));
}

document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>tab(b.dataset.tab));
$('quickAdd').onclick=()=>tab('add');

$('goalK').value=db.goals.k;
$('goalP').value=db.goals.p;
$('goalC').value=db.goals.c;
$('goalF').value=db.goals.f;

render();

if('serviceWorker'in navigator){
window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
}
