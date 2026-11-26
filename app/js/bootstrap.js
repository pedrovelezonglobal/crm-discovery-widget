(function(){
'use strict';
function connect(){if(!globalThis.ZOHO?.embeddedApp){initializationError='No se pudo cargar el SDK de Zoho. Abre app/widget.html desde el widget instalado en CRM.';render();return;}ZOHO.embeddedApp.on('PageLoad',data=>initializeCRM(data||{}));ZOHO.embeddedApp.init().then(()=>initializeCRM()).catch(e=>{initializationError='No se pudo iniciar la sesión del widget. Abre esta página dentro de Zoho CRM.';render();});}
if(globalThis.DISCOVERY_DEMO){connect();return;}
if(window.self===window.top){initializationError='Esta página necesita el contexto de Zoho CRM. Para revisar sin conexión utiliza app/demo.html o la versión standalone.';render();return;}
const sdk=document.createElement('script');sdk.src='https://live.zwidgets.com/js-sdk/1.2/ZohoEmbededAppSDK.min.js';sdk.onload=connect;sdk.onerror=()=>{initializationError='No se pudo descargar el SDK oficial de Zoho. Verifica la conexión y vuelve a abrir el widget.';render();};document.head.appendChild(sdk);
})();
