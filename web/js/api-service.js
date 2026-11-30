/* Future integration boundary. No endpoints are called in the frontend demo.
   Proposed contract: POST /api/scans (multipart front, back); GET /api/scans/:id.
   A production response must distinguish OCR observations, identification and screening.
*/
window.MediAPI = {
  enabled:false,
  baseUrl:'/api',
  async initialize() {
    try {
      const response=await fetch('/api/scans',{credentials:'same-origin',cache:'no-store'});
      this.enabled=response.ok&&response.headers.get('content-type')?.includes('application/json');
      return this.enabled;
    } catch { this.enabled=false; return false; }
  },
  async request(path, options={}) {
    if (!this.enabled) throw new Error('Backend connection is unavailable. Try sample analysis.');
    const response=await fetch(this.baseUrl+path,{...options,credentials:'same-origin'});
    if(!response.ok) throw new Error(`Request failed (${response.status}). Please try again.`);
    if(response.status===204)return null;
    return response.json();
  },
  async sendImages(front,back,signal) {
    const data=new FormData();data.append('front',front);if(back)data.append('back',back);
    return this.request('/scans',{method:'POST',body:data,signal});
  },
  async getResult(id,signal){return this.request('/scans/'+encodeURIComponent(id),{signal});}
  ,async listScans(){return this.request('/scans');}
  ,async saveScan(record){return this.request('/scans',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(record)});}
  ,async deleteScan(id){return this.request('/scans/'+encodeURIComponent(id),{method:'DELETE'});}
  ,async clearScans(){return this.request('/scans',{method:'DELETE'});}
};
