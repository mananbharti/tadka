const fs=require('fs');const R=f=>fs.readFileSync(__dirname+'/'+f,'utf8');let core=R('core.js');
let h=R('page.src.html').replace('@@GLOBE@@',()=>R('globe.b64')).replace('@@REGION@@',()=>R('region.b64')).replace('@@CITIES@@',()=>R('cities.b64')).replace('@@CORE@@',()=>core);
fs.writeFileSync(__dirname+'/../jugnu.html','<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'+h.replace('</style>','</style>\n</head>\n<body>')+'</body>\n</html>\n');console.log(fs.statSync(__dirname+'/../jugnu.html').size);
