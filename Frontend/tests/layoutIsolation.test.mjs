import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createBubblePositions} from '../src/Pages/LearningGame/utils/gameUtils.js';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const scopes=[
  [
    "src/Styles/HomePage.css",
    ".anvaya-page--home"
  ],
  [
    "src/Styles/TherapistDashboard.css",
    ".anvaya-page--therapist"
  ],
  [
    "src/Styles/StudentDashboard.css",
    ".anvaya-page--student"
  ],
  [
    "src/Styles/AdminDashboard.css",
    ".anvaya-page--admin"
  ],
  [
    "src/Styles/TestGame.css",
    ".anvaya-page--word-game"
  ],
  [
    "src/Pages/TestQuiz/StartPage.css",
    ".anvaya-page--quiz-start"
  ],
  [
    "src/Pages/TestQuiz/QuizPage.css",
    ".anvaya-page--quiz"
  ],
  [
    "src/Pages/TestQuiz/ResultsPage.css",
    ".anvaya-page--quiz-results"
  ],
  [
    "src/Pages/LearningGame/LearningGame.css",
    ".anvaya-page--math-game"
  ],
  [
    "src/Pages/focusmastergame/FocusMasterGame.css",
    ".anvaya-page--focus-game"
  ],
  [
    "src/Pages/focusmastergame/quizresults.css",
    ".anvaya-page--focus-game"
  ],
  [
    "src/Styles/StudentViewPage.css",
    ".anvaya-page--student-view"
  ],
  [
    "src/Styles/ReportPages.css",
    ".anvaya-page--report"
  ],
  [
    "src/Styles/ActivityManager.css",
    ".anvaya-activity-scope"
  ],
  [
    "src/Styles/FormCard.css",
    ".anvaya-form-scope"
  ]
];

// Track strings, parentheses and brackets when splitting CSS rule preludes.
function boundary(text,start,chars) {
  let quote='',paren=0,bracket=0;
  for(let i=start;i<text.length;i++){
    const c=text[i];
    if(quote){if(c==='\\'){i++;continue;}if(c===quote)quote='';continue;}
    if(c==='"'||c==="'"){quote=c;continue;}
    if(c==='(')paren++; else if(c===')')paren--;
    if(c==='[')bracket++; else if(c===']')bracket--;
    if(!paren&&!bracket&&chars.includes(c))return i;
  }
  return text.length;
}
function headers(css) {
  const text=css.replace(/\/\*[\s\S]*?\*\//g,'');
  const list=[];
  function walk(s){
    let cursor=0;
    while(cursor<s.length){
      const end=boundary(s,cursor,'{;');
      if(end===s.length)break;
      if(s[end]===';'){cursor=end+1;continue;}
      const head=s.slice(cursor,end).trim();
      let count=1,close=end+1;
      while(count){
        close=boundary(s,close,'{}');
        assert.ok(close<s.length,'CSS braces must be balanced');
        count+=s[close]==='{'?1:-1;
        close++;
      }
      if(/^@(media|supports|layer|container)\b/.test(head))walk(s.slice(end+1,close-1));
      else if(!head.startsWith('@'))list.push(head);
      cursor=close;
    }
  }
  walk(text);
  return list;
}
function selectors(header) {
  const out=[];
  let i=0;
  while(i<header.length){
    const j=boundary(header,i,',');
    out.push(header.slice(i,j).trim());i=j+1;
  }
  return out;
}

test('every existing route has a page layout scope',()=>{
  const app=read('src/App.jsx');
  const elements=[...app.matchAll(/<Route\s+path="[^"]+"\s+element=\{([^}]+)\}/g)];
  assert.equal(elements.length,15);
  assert.ok(elements.every(x=>x[1].startsWith('<PageLayout page=')));
  assert.ok(app.includes('anvaya-page--${page}'));
});
test('all fifteen page and embedded-component stylesheets are isolated',()=>{
  for(const [path,scope] of scopes){
    const css=read(path);
    assert.ok(scope,path);
    for(const h of headers(css)){
      for(const selector of selectors(h)){
        assert.ok(selector.startsWith(scope)||selector.startsWith(':where('+scope+')'),path+': '+selector);
      }
    }
  }
});
test('animation names cannot collide between loaded pages',()=>{
  const keys=new Set();
  for(const [path] of scopes){
    for(const [,name] of read(path).matchAll(/@keyframes\s+([\w-]+)/g)){
      assert.ok(name.startsWith('anvaya-'),name);
      assert.ok(!keys.has(name),'duplicate animation '+name);
      keys.add(name);
    }
  }
});
test('quiz progress and camera no longer sit inside clipped or fixed overlapping elements',()=>{
  const quiz=read('src/Pages/TestQuiz/QuizPage.jsx');
  assert.ok(quiz.indexOf('className="progress-text"')<quiz.indexOf('className="progress-bar"'));
  assert.ok(quiz.includes('className="quiz-camera"'));
  assert.ok(!quiz.includes("position: 'fixed'"));
  const css=read('src/Styles/PageLayout.css');
  assert.match(css,/\.score-ring\s*\{\s*position: absolute; inset: 0/);
  assert.match(css,/\.quiz-workspace\.has-camera\s*\{\s*grid-template-columns: minmax\(0,\s*1fr\)/);
});
test('moving game answers start inside the available horizontal playfield',()=>{
  const options=[{value:1,isCorrect:true},{value:2,isCorrect:false},{value:3,isCorrect:false}];
  for(const width of [150,320,768,1440]){
    const bounds={width,height:280};
    const bubbles=createBubblePositions(options,bounds);
    assert.equal(bubbles.length,3);
    assert.equal(bubbles[0].isCorrect,true);
    for(const b of bubbles){
      assert.ok(b.x>=0&&b.x<=Math.max(0,width-80));
      assert.ok(b.y>=280);
    }
  }
});
