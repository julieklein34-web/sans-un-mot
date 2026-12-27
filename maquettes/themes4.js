const fs=require('fs'),N=__dirname+'/npm/node_modules/@fontsource',b=p=>'data:font/woff2;base64,'+fs.readFileSync(p,'base64');
const T=(fond,creux,encre,fort,surFort,clair,police,taille,x='')=>({fond:'',css:`@font-face{font-family:Tt;src:url(${b(police.includes('/')?N+police:`${N}/${police}/files/${police}-latin-400-normal.woff2`)});font-weight:100 900}
:root{--fort:${fort};--citron:${clair};--encre:${encre};--autre:${clair}}html{background:${fond}}#fond{display:none}
h1,h2,h3,#code{font-family:Tt}h1{background:none!important;transform:none;font-size:${taille}vw;color:${encre}}#accueil header p{background:none;transform:none}
.carte,.vide,.carte em,.eventail img{border-radius:8px}.carte em{border-radius:0 0 8px 8px}.mienne{box-shadow:0 0 0 4px var(--fort)}.fort,.carte em{color:${surFort}}
#cote{background:none;margin:0;padding:0}#cote.appel{box-shadow:none}#grille .vide,#cote .vide{background:${creux}}
button:not(.carte),input,.dossier,#table header,#accueil section{border-radius:10px}.dossier button:not(.carte){border-radius:5px}#accueil section{border-radius:14px}
.eventail img{width:104px;height:104px}${x}`});
const clair=(c,bt)=>`h1,#accueil header p{color:${c}!important}`;
const champ=c=>`input,.option{background:${c}!important}`;
module.exports={
aubergine:T('#2c1739','#3b2349','#2c1739','#ffab80','#2c1739','#f6d3e8','shrikhand',14,clair('#ffc9a3')+champ('#f6eff8')),
encre:T('#131a33','#202945','#131a33','#ff9f88','#131a33','#d3dbff','rammetto-one',11,clair('#ffd3ab')+champ('#eef0fa')),
foret:T('#12342c','#1e443a','#12342c','#ffb18c','#12342c','#d3ebc6','shrikhand',14,clair('#ffd4b5')+champ('#eef5ee')),
cacao:T('#35221e','#46302b','#35221e','#f7a8b4','#35221e','#ffe2c4','rammetto-one',11,clair('#ffc3cb')+champ('#f8f0ec')),
petrole:T('#0c3142','#174254','#0c3142','#f8b4d3','#0c3142','#bfecdd','shrikhand',14,clair('#bfecdd')+champ('#ebf3f6')),
charbon:T('#23212e','#322f40','#23212e','#c4b0ff','#23212e','#ffd9bd','rammetto-one',11,clair('#d2c4ff')+champ('#f1eff8')),
};
