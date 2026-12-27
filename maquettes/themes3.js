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
peche:T('#ffc9a8','#f8b790','#4b1d4f','#7b2f7d','#fff','#ffecc4','shrikhand',14,champ('#fbf0ea')),
crepuscule:T('#51407f','#5f4d90','#2e2258','#ffb07c','#2e2258','#ffdcc0','shrikhand',14,clair('#ffd0a8')+champ('#f1edf9')),
lavande:T('#cdc3f1','#bbafe8','#2f2566','#ff9f73','#2f2566','#ffdcc2','rammetto-one',11,champ('#f3f0fc')),
lagune:T('#1f4b58','#2b5b69','#173943','#ffb58a','#173943','#c4ebdf','rammetto-one',11,clair('#ffd2a8')+champ('#eaf3f3')),
rose:T('#f1b5b8','#e8a2a7','#1f2a5c','#2b3a80','#fff','#ffe8cd','shrikhand',14,champ('#fbf0ef')),
brume:T('#a8c3e8','#95b3dd','#1e2a5a','#ff9583','#1e2a5a','#ffe3cf','rammetto-one',11,champ('#eef3fb')),
};
