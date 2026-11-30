/* Fictional packaging fixtures for interface demonstrations. Never inferred from photos. */
window.MediDemo = (() => {
  const fixtures = [
    {id:'sample-1',name:'Dolo 650',generic:'Paracetamol',strength:'650 mg',manufacturer:'Sample manufacturer A',batch:'DEMO-D650-01',date:'2026-11-17',expiry:'2027-08',mfg:'2025-09',mrp:'₹32.00',status:'Information available',category:'Tablets'},
    {id:'sample-2',name:'Pan 40',generic:'Pantoprazole',strength:'40 mg',manufacturer:'Sample manufacturer B',batch:'DEMO-P40-02',date:'2026-11-16',expiry:'Unclear',mfg:'2025-07',mrp:'₹145.00',status:'Expiry information unclear',category:'Tablets'},
    {id:'sample-3',name:'Augmentin 625',generic:'Amoxicillin + clavulanic acid',strength:'500 mg + 125 mg',manufacturer:'Sample manufacturer C',batch:'DEMO-A625-03',date:'2026-11-15',expiry:'2027-06',mfg:'2025-07',mrp:'₹220.00',status:'Requires verification',category:'Tablets'},
    {id:'sample-4',name:'Unidentified package',generic:'Not available',strength:'Not available',manufacturer:'Not available',batch:'Unreadable',date:'2026-11-14',expiry:'Unclear',mfg:'Unreadable',mrp:'Unreadable',status:'Unable to identify',category:'Unknown'},
    {id:'sample-5',name:'Vitamin C sample',generic:'Ascorbic acid',strength:'500 mg',manufacturer:'Sample manufacturer D',batch:'DEMO-C500-05',date:'2026-11-12',expiry:'2027-04',mfg:'2025-05',mrp:'₹85.00',status:'Information available',category:'Tablets'},
    {id:'sample-6',name:'Syrup sample',generic:'Not verified',strength:'Not verified',manufacturer:'Sample manufacturer E',batch:'DEMO-SYR-06',date:'2026-11-11',expiry:'2026-09',mfg:'2024-10',mrp:'₹110.00',status:'Requires verification',category:'Liquid'}
  ];
  return { fixtures, create(scenario='unidentified') {
    const base = scenario === 'sample' ? fixtures[0] : fixtures[3];
    const date = new Date();
    return {...base, id:'demo-'+Date.now(), date:`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`, uploaded:true, demo:true};
  }};
})();
