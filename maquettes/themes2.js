const fs=require('fs'),N=__dirname+'/npm/node_modules/@fontsource',b=p=>'data:font/woff2;base64,'+fs.readFileSync(p,'base64');
const T=(fond,creux,encre,fort,surFort,clair,police,taille,x='')=>({fond:'',css:`@font-face{font-family:Tt;src:url(${b(police.includes('/')?N+police:`${N}/${police}/files/${police}-latin-400-normal.woff2`)});font-weight:100 900}
:root{--fort:${fort};--citron:${clair};--encre:${encre};--autre:${clair}}html{background:${fond}}#fond{display:none}
h1,h2,h3,#code{font-family:Tt}h1{background:none!important;transform:none;font-size:${taille}vw;color:${encre}}#accueil header p{background:none;transform:none}
.carte,.vide,.carte em,.eventail img{border-radius:8px}.carte em{border-radius:0 0 8px 8px}.mienne{box-shadow:0 0 0 4px var(--fort)}.fort,.carte em{color:${surFort}}
#cote{background:none;margin:0;padding:0}#cote.appel{box-shadow:none}#grille .vide,#cote .vide{background:${creux}}
button:not(.carte),input,.dossier,#table header,#accueil section{border-radius:10px}.dossier button:not(.carte){border-radius:5px}#accueil section{border-radius:14px}
.eventail img{width:104px;height:104px}${x}`});
const clair=(c,bt)=>`h1,#accueil header p{color:${c}!important}`;
module.exports={
anis:T('#d3ea62','#c1da48','#34135c','#6a2be0','#fff','#ffc2ec','dela-gothic-one',12.2),
electrique:T('#2a3bf2','#2030d2','#10154f','#10154f','#dfff4a','#dfff4a','-variable/unbounded/files/unbounded-latin-wght-normal.woff2',11,clair('#dfff4a')+'h1{font-weight:800}.mienne{box-shadow:0 0 0 4px #dfff4a}.carte em{background:#dfff4a;color:#10154f}'),
bonbon:T('#ff9cc9','#f987ba','#0c4034','#0c6b52','#fff','#e2f277','chango',11.6),
menthe:T('#b9ecd9','#a2dfc9','#4b2015','#7a3420','#fff','#ffc49b','bagel-fat-one',15),
abricot:T('#ffb07c','#f79d64','#2c1a6b','#4a2fd0','#fff','#fff1a8','shrikhand',14.5),
nuit:T('#1b2a5c','#263871','#1b2a5c','#ff7fb5','#1b2a5c','#a8f0df','rammetto-one',11,clair('#a8f0df')),
};
