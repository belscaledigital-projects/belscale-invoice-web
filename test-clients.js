const url = 'https://oygjuqdudgruljzprvji.supabase.co/rest/v1/clients?id=eq.c-nhkzvihpa&select=*';
const anonKey = 'sb_publishable_WKM4r-D3BH6EpyFA04nhXg_ujq9xQar';

fetch(url, {
  headers: {
    'apikey': anonKey,
    'Authorization': 'Bearer ' + anonKey
  }
}).then(res => res.json()).then(console.log).catch(console.error);
